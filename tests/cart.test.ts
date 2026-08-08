import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import {
	addCartItem,
	CartServiceError,
	getCart,
	removeCartItem
} from '../src/lib/server/cart/service.ts';
import { db } from '../src/lib/server/db/index.ts';
import { carts, colors, products } from '../src/lib/server/db/schema.ts';

let colorId: number;
let productId: number;

function createCart(): string {
	const id = randomUUID();
	const now = new Date();

	db.insert(carts).values({ id, createdAt: now, updatedAt: now }).run();

	return id;
}

beforeAll(() => {
	const color = db
		.insert(colors)
		.values({ name: 'Тестовый', hex: '#123456' })
		.returning({ id: colors.id })
		.get();

	colorId = color.id;

	const product = db
		.insert(products)
		.values({
			slug: `test-product-${randomUUID()}`,
			title: 'Тестовый товар',
			priceCents: 1500,
			glbPath: 'models/test.glb',
			createdAt: new Date()
		})
		.returning({ id: products.id })
		.get();

	productId = product.id;
});

describe('итог корзины', () => {
	it('сумма строк равна итогу корзины', () => {
		const cartId = createCart();

		addCartItem(cartId, { kind: 'product', productId, colorId, quantity: 2 });
		addCartItem(cartId, { kind: 'product', productId, colorId, quantity: 3 });

		const cart = getCart(cartId);
		const sum = cart.lines.reduce((total, line) => total + line.totalCents, 0);

		expect(cart.totalCents).toBe(sum);
		expect(cart.totalCents).toBe(1500 * 2 + 1500 * 3);
	});

	it('удаление строки пересчитывает итог', () => {
		const cartId = createCart();

		const afterFirst = addCartItem(cartId, {
			kind: 'product',
			productId,
			colorId,
			quantity: 1
		});
		const afterSecond = addCartItem(cartId, {
			kind: 'product',
			productId,
			colorId,
			quantity: 4
		});
		const [firstLine] = afterFirst.lines;

		const afterRemoval = removeCartItem(cartId, firstLine.id);

		expect(afterRemoval.lines).toHaveLength(1);
		expect(afterRemoval.totalCents).toBe(afterSecond.totalCents - firstLine.totalCents);
	});
});

describe('инварианты позиций', () => {
	it('отклоняет количество вне диапазона 1..20', () => {
		const cartId = createCart();

		expect(() => addCartItem(cartId, { kind: 'product', productId, colorId, quantity: 0 })).toThrow(
			CartServiceError
		);
		expect(() =>
			addCartItem(cartId, { kind: 'product', productId, colorId, quantity: 21 })
		).toThrow(CartServiceError);
	});

	it('отклоняет custom-позицию без uploadId', () => {
		const cartId = createCart();

		expect(() =>
			addCartItem(cartId, { kind: 'custom', colorId, targetSizeMm: 50, quantity: 1 })
		).toThrow(CartServiceError);
	});
});
