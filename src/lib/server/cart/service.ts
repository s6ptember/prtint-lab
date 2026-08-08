import { and, asc, eq } from 'drizzle-orm';
import { customUnitPrice } from '$lib/domain/pricing';
import { config } from '$lib/server/config';
import { db } from '$lib/server/db';
import { cartItems, carts, colors, products, uploads } from '$lib/server/db/schema';
import { getSettings } from '$lib/server/settings';
import { fileUrl } from '$lib/server/storage/files';
import type { CartLineView, CartView } from '$lib/types';

const MIN_QUANTITY = 1;
const MAX_QUANTITY = 20;

export class CartServiceError extends Error {
	constructor(
		public readonly status: number,
		public readonly code: string,
		message: string
	) {
		super(message);
	}
}

export type AddCartItemInput = {
	kind: 'product' | 'custom';
	productId?: number;
	uploadId?: string;
	colorId: number;
	targetSizeMm?: number;
	quantity: number;
};

type CartItemRow = typeof cartItems.$inferSelect;

function assertQuantity(quantity: number): void {
	if (!Number.isInteger(quantity) || quantity < MIN_QUANTITY || quantity > MAX_QUANTITY) {
		throw new CartServiceError(
			400,
			'bad_quantity',
			`Количество должно быть от ${MIN_QUANTITY} до ${MAX_QUANTITY}.`
		);
	}
}

function touchCart(cartId: string): void {
	db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cartId)).run();
}

function toLineView(row: {
	item: CartItemRow;
	colorName: string;
	colorHex: string;
	productTitle: string | null;
	productPoster: string | null;
	uploadName: string | null;
}): CartLineView {
	const title = row.item.kind === 'product' ? (row.productTitle ?? '') : (row.uploadName ?? '');
	const previewUrl =
		row.item.kind === 'product' && row.productPoster ? fileUrl(row.productPoster) : null;

	return {
		id: row.item.id,
		kind: row.item.kind,
		title,
		color: { id: row.item.colorId, name: row.colorName, hex: row.colorHex },
		targetSizeMm: row.item.targetSizeMm,
		quantity: row.item.quantity,
		unitPriceCents: row.item.unitPriceCents,
		totalCents: row.item.unitPriceCents * row.item.quantity,
		previewUrl
	};
}

export function getCart(cartId: string): CartView {
	const rows = db
		.select({
			item: cartItems,
			colorName: colors.name,
			colorHex: colors.hex,
			productTitle: products.title,
			productPoster: products.posterPath,
			uploadName: uploads.originalName
		})
		.from(cartItems)
		.innerJoin(colors, eq(cartItems.colorId, colors.id))
		.leftJoin(products, eq(cartItems.productId, products.id))
		.leftJoin(uploads, eq(cartItems.uploadId, uploads.id))
		.where(eq(cartItems.cartId, cartId))
		.orderBy(asc(cartItems.id))
		.all();

	const lines = rows.map(toLineView);
	const totalCents = lines.reduce((sum, line) => sum + line.totalCents, 0);
	const itemsCount = lines.reduce((sum, line) => sum + line.quantity, 0);

	return { lines, itemsCount, totalCents, currency: config.currency };
}

export function addCartItem(cartId: string, input: AddCartItemInput): CartView {
	assertQuantity(input.quantity);

	const color = db.select().from(colors).where(eq(colors.id, input.colorId)).get();

	if (!color) {
		throw new CartServiceError(404, 'color_not_found', 'Цвет не найден. Обновите страницу.');
	}

	const now = new Date();

	if (input.kind === 'product') {
		if (input.productId === undefined) {
			throw new CartServiceError(400, 'bad_request', 'Не выбран товар.');
		}

		const product = db
			.select()
			.from(products)
			.where(and(eq(products.id, input.productId), eq(products.isActive, true)))
			.get();

		if (!product) {
			throw new CartServiceError(404, 'product_not_found', 'Товар не найден или снят с продажи.');
		}

		db.insert(cartItems)
			.values({
				cartId,
				kind: 'product',
				productId: product.id,
				colorId: color.id,
				quantity: input.quantity,
				unitPriceCents: product.priceCents,
				createdAt: now
			})
			.run();
	} else {
		if (input.uploadId === undefined || input.targetSizeMm === undefined) {
			throw new CartServiceError(400, 'bad_request', 'Не хватает данных о модели.');
		}

		const upload = db.select().from(uploads).where(eq(uploads.id, input.uploadId)).get();

		if (!upload) {
			throw new CartServiceError(
				404,
				'upload_not_found',
				'Модель не найдена. Загрузите файл заново.'
			);
		}

		const settings = getSettings();
		let unitPriceCents: number;

		try {
			unitPriceCents = customUnitPrice(
				{
					triangles: upload.triangles,
					volumeMm3: upload.volumeMm3,
					bbox: { x: upload.bboxXMm, y: upload.bboxYMm, z: upload.bboxZMm }
				},
				input.targetSizeMm,
				settings
			);
		} catch (cause) {
			const message = cause instanceof Error ? cause.message : 'Размер вне допустимого диапазона.';

			throw new CartServiceError(422, 'bad_size', message);
		}

		db.insert(cartItems)
			.values({
				cartId,
				kind: 'custom',
				uploadId: upload.id,
				colorId: color.id,
				targetSizeMm: input.targetSizeMm,
				quantity: input.quantity,
				unitPriceCents,
				createdAt: now
			})
			.run();
	}

	touchCart(cartId);

	return getCart(cartId);
}

function findOwnedItem(cartId: string, itemId: number): { id: number } {
	const item = db
		.select({ id: cartItems.id })
		.from(cartItems)
		.where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)))
		.get();

	if (!item) {
		throw new CartServiceError(404, 'item_not_found', 'Позиция не найдена в вашей корзине.');
	}

	return item;
}

export function updateCartItemQuantity(cartId: string, itemId: number, quantity: number): CartView {
	assertQuantity(quantity);
	const item = findOwnedItem(cartId, itemId);

	db.update(cartItems).set({ quantity }).where(eq(cartItems.id, item.id)).run();
	touchCart(cartId);

	return getCart(cartId);
}

export function removeCartItem(cartId: string, itemId: number): CartView {
	const item = findOwnedItem(cartId, itemId);

	db.delete(cartItems).where(eq(cartItems.id, item.id)).run();
	touchCart(cartId);

	return getCart(cartId);
}

export function clearCart(cartId: string): void {
	db.delete(cartItems).where(eq(cartItems.cartId, cartId)).run();
	touchCart(cartId);
}
