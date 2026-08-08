import { randomUUID } from 'node:crypto';
import { and, desc, eq, ne } from 'drizzle-orm';
import { formatOrderNumber } from '$lib/domain/format';
import { customUnitPrice } from '$lib/domain/pricing';
import { getCart } from '$lib/server/cart/service';
import { config } from '$lib/server/config';
import { db } from '$lib/server/db';
import { cartItems, colors, orderItems, orders, products, uploads } from '$lib/server/db/schema';
import { getSettings } from '$lib/server/settings';
import type { CustomerInput, OrderStatus } from '$lib/types';

export class OrderServiceError extends Error {
	constructor(
		public readonly status: number,
		message: string
	) {
		super(message);
	}
}

type OrderLineView = {
	kind: 'product' | 'custom';
	title: string;
	colorName: string;
	colorHex: string;
	targetSizeMm: number | null;
	quantity: number;
	unitPriceCents: number;
	totalCents: number;
};

export type OrderDetails = {
	id: string;
	number: string;
	status: OrderStatus;
	customerName: string;
	customerEmail: string;
	totalCents: number;
	currency: string;
	createdAt: Date;
	paidAt: Date | null;
	lines: OrderLineView[];
};

type PreparedLine = {
	kind: 'product' | 'custom';
	title: string;
	colorName: string;
	colorHex: string;
	targetSizeMm: number | null;
	quantity: number;
	unitPriceCents: number;
	productId: number | null;
	uploadId: string | null;
	stlPath: string | null;
};

function prepareLines(cartId: string): PreparedLine[] {
	const rows = db
		.select({
			item: cartItems,
			colorName: colors.name,
			colorHex: colors.hex,
			productTitle: products.title,
			productPriceCents: products.priceCents,
			uploadName: uploads.originalName,
			uploadStoredPath: uploads.storedPath,
			uploadTriangles: uploads.triangles,
			uploadVolumeMm3: uploads.volumeMm3,
			uploadBboxXMm: uploads.bboxXMm,
			uploadBboxYMm: uploads.bboxYMm,
			uploadBboxZMm: uploads.bboxZMm
		})
		.from(cartItems)
		.innerJoin(colors, eq(cartItems.colorId, colors.id))
		.leftJoin(products, eq(cartItems.productId, products.id))
		.leftJoin(uploads, eq(cartItems.uploadId, uploads.id))
		.where(eq(cartItems.cartId, cartId))
		.all();

	let settings: ReturnType<typeof getSettings> | undefined;

	return rows.map((row): PreparedLine => {
		if (row.item.kind === 'product') {
			if (row.productPriceCents === null || row.productTitle === null) {
				throw new OrderServiceError(409, 'Товар в корзине больше не найден.');
			}

			return {
				kind: 'product',
				title: row.productTitle,
				colorName: row.colorName,
				colorHex: row.colorHex,
				targetSizeMm: null,
				quantity: row.item.quantity,
				unitPriceCents: row.productPriceCents,
				productId: row.item.productId,
				uploadId: null,
				stlPath: null
			};
		}

		if (
			row.uploadName === null ||
			row.uploadStoredPath === null ||
			row.uploadTriangles === null ||
			row.uploadVolumeMm3 === null ||
			row.uploadBboxXMm === null ||
			row.uploadBboxYMm === null ||
			row.uploadBboxZMm === null ||
			row.item.targetSizeMm === null
		) {
			throw new OrderServiceError(409, 'Загруженная модель больше не найдена.');
		}

		settings ??= getSettings();

		let unitPriceCents: number;

		try {
			unitPriceCents = customUnitPrice(
				{
					triangles: row.uploadTriangles,
					volumeMm3: row.uploadVolumeMm3,
					bbox: { x: row.uploadBboxXMm, y: row.uploadBboxYMm, z: row.uploadBboxZMm }
				},
				row.item.targetSizeMm,
				settings
			);
		} catch (cause) {
			const message = cause instanceof Error ? cause.message : 'Размер вне допустимого диапазона.';

			throw new OrderServiceError(422, message);
		}

		return {
			kind: 'custom',
			title: row.uploadName,
			colorName: row.colorName,
			colorHex: row.colorHex,
			targetSizeMm: row.item.targetSizeMm,
			quantity: row.item.quantity,
			unitPriceCents,
			productId: null,
			uploadId: row.item.uploadId,
			stlPath: row.uploadStoredPath
		};
	});
}

export function createOrder(
	cartId: string,
	customer: CustomerInput
): { id: string; number: string; totalCents: number; currency: string; lines: PreparedLine[] } {
	const cart = getCart(cartId);

	if (cart.lines.length === 0) {
		throw new OrderServiceError(409, 'Корзина пуста. Добавьте что-нибудь перед оформлением.');
	}

	const lines = prepareLines(cartId);
	const totalCents = lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
	const now = new Date();
	const orderId = randomUUID();

	const number = db.transaction((tx) => {
		const result = tx
			.insert(orders)
			.values({
				id: orderId,
				number: 'PENDING',
				status: 'pending',
				customerName: customer.name,
				customerPhone: customer.phone,
				customerEmail: customer.email,
				addressCity: customer.city,
				addressLine: customer.address,
				addressPostcode: customer.postcode,
				comment: customer.comment,
				totalCents,
				currency: config.currency,
				createdAt: now
			})
			.run();

		const orderNumber = formatOrderNumber(Number(result.lastInsertRowid));

		tx.update(orders).set({ number: orderNumber }).where(eq(orders.id, orderId)).run();

		tx.insert(orderItems)
			.values(
				lines.map((line) => ({
					orderId,
					kind: line.kind,
					title: line.title,
					colorName: line.colorName,
					colorHex: line.colorHex,
					targetSizeMm: line.targetSizeMm,
					quantity: line.quantity,
					unitPriceCents: line.unitPriceCents,
					productId: line.productId,
					uploadId: line.uploadId,
					stlPath: line.stlPath
				}))
			)
			.run();

		return orderNumber;
	});

	return { id: orderId, number, totalCents, currency: config.currency, lines };
}

export function setOrderStripeSession(orderId: string, stripeSessionId: string): void {
	db.update(orders).set({ stripeSessionId }).where(eq(orders.id, orderId)).run();
}

export function getOrderByNumber(number: string): OrderDetails | undefined {
	const order = db.select().from(orders).where(eq(orders.number, number)).get();

	if (!order) {
		return undefined;
	}

	const items = db.select().from(orderItems).where(eq(orderItems.orderId, order.id)).all();

	return {
		id: order.id,
		number: order.number,
		status: order.status,
		customerName: order.customerName,
		customerEmail: order.customerEmail,
		totalCents: order.totalCents,
		currency: order.currency,
		createdAt: order.createdAt,
		paidAt: order.paidAt,
		lines: items.map((item) => ({
			kind: item.kind,
			title: item.title,
			colorName: item.colorName,
			colorHex: item.colorHex,
			targetSizeMm: item.targetSizeMm,
			quantity: item.quantity,
			unitPriceCents: item.unitPriceCents,
			totalCents: item.unitPriceCents * item.quantity
		}))
	};
}

export type OrderSummary = {
	number: string;
	status: OrderStatus;
	customerName: string;
	totalCents: number;
	currency: string;
	createdAt: Date;
};

const ORDER_STATUSES: OrderStatus[] = ['pending', 'paid', 'failed', 'cancelled'];

export function listOrders(status?: string | null): OrderSummary[] {
	const rows =
		status && ORDER_STATUSES.includes(status as OrderStatus)
			? db
					.select()
					.from(orders)
					.where(eq(orders.status, status as OrderStatus))
					.orderBy(desc(orders.createdAt))
					.all()
			: db.select().from(orders).orderBy(desc(orders.createdAt)).all();

	return rows.map((order) => ({
		number: order.number,
		status: order.status,
		customerName: order.customerName,
		totalCents: order.totalCents,
		currency: order.currency,
		createdAt: order.createdAt
	}));
}

type AdminOrderLine = OrderLineView & { stlPath: string | null };

export type AdminOrderDetails = Omit<OrderDetails, 'lines'> & {
	customerPhone: string;
	addressCity: string;
	addressLine: string;
	addressPostcode: string;
	comment: string;
	lines: AdminOrderLine[];
};

export function getAdminOrderByNumber(number: string): AdminOrderDetails | undefined {
	const order = db.select().from(orders).where(eq(orders.number, number)).get();

	if (!order) {
		return undefined;
	}

	const items = db.select().from(orderItems).where(eq(orderItems.orderId, order.id)).all();

	return {
		id: order.id,
		number: order.number,
		status: order.status,
		customerName: order.customerName,
		customerEmail: order.customerEmail,
		customerPhone: order.customerPhone,
		addressCity: order.addressCity,
		addressLine: order.addressLine,
		addressPostcode: order.addressPostcode,
		comment: order.comment,
		totalCents: order.totalCents,
		currency: order.currency,
		createdAt: order.createdAt,
		paidAt: order.paidAt,
		lines: items.map((item) => ({
			kind: item.kind,
			title: item.title,
			colorName: item.colorName,
			colorHex: item.colorHex,
			targetSizeMm: item.targetSizeMm,
			quantity: item.quantity,
			unitPriceCents: item.unitPriceCents,
			totalCents: item.unitPriceCents * item.quantity,
			stlPath: item.stlPath
		}))
	};
}

export function cancelOrder(orderId: string): void {
	db.update(orders)
		.set({ status: 'cancelled' })
		.where(and(eq(orders.id, orderId), ne(orders.status, 'paid')))
		.run();
}
