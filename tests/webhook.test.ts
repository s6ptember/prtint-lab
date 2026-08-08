import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import type Stripe from 'stripe';
import { beforeAll, describe, expect, it } from 'vitest';
import { addCartItem } from '../src/lib/server/cart/service.ts';
import { config } from '../src/lib/server/config.ts';
import { db } from '../src/lib/server/db/index.ts';
import { carts, colors, orders, products, stripeEvents } from '../src/lib/server/db/schema.ts';
import { createOrder } from '../src/lib/server/orders/service.ts';
import {
	constructStripeEvent,
	handleStripeEvent,
	WebhookSignatureError
} from '../src/lib/server/payments/webhook.ts';
import type { CustomerInput } from '../src/lib/types/index.ts';

const CUSTOMER: CustomerInput = {
	name: 'Тест Тестов',
	phone: '+70000000000',
	email: 'test@example.com',
	city: 'Батуми',
	address: 'ул. Тестовая, 1',
	postcode: '6000',
	comment: ''
};

let colorId: number;
let productId: number;

function createCart(): string {
	const id = randomUUID();
	const now = new Date();

	db.insert(carts).values({ id, createdAt: now, updatedAt: now }).run();

	return id;
}

function createPendingOrder(): string {
	const cartId = createCart();

	addCartItem(cartId, { kind: 'product', productId, colorId, quantity: 1 });

	return createOrder(cartId, CUSTOMER).id;
}

function completedEvent(orderId: string, eventId: string = randomUUID()): Stripe.Event {
	return {
		id: eventId,
		type: 'checkout.session.completed',
		data: {
			object: {
				client_reference_id: orderId,
				metadata: {},
				payment_intent: 'pi_test_123'
			}
		}
	} as unknown as Stripe.Event;
}

beforeAll(() => {
	const color = db
		.insert(colors)
		.values({ name: 'Тестовый', hex: '#654321' })
		.returning({ id: colors.id })
		.get();

	colorId = color.id;

	const product = db
		.insert(products)
		.values({
			slug: `webhook-test-${randomUUID()}`,
			title: 'Товар для вебхука',
			priceCents: 2000,
			glbPath: 'models/test.glb',
			createdAt: new Date()
		})
		.returning({ id: products.id })
		.get();

	productId = product.id;
});

describe('checkout.session.completed', () => {
	it('переводит заказ в paid и проставляет paidAt', () => {
		const orderId = createPendingOrder();

		handleStripeEvent(completedEvent(orderId));

		const order = db.select().from(orders).where(eq(orders.id, orderId)).get();

		expect(order?.status).toBe('paid');
		expect(order?.paidAt).toBeInstanceOf(Date);
	});

	it('повторная доставка того же события не меняет заказ и не дублирует запись', () => {
		const orderId = createPendingOrder();
		const event = completedEvent(orderId);

		handleStripeEvent(event);
		const first = db.select().from(orders).where(eq(orders.id, orderId)).get();

		handleStripeEvent(event);
		const second = db.select().from(orders).where(eq(orders.id, orderId)).get();

		expect(second?.status).toBe('paid');
		expect(second?.paidAt?.getTime()).toBe(first?.paidAt?.getTime());

		const deliveries = db.select().from(stripeEvents).where(eq(stripeEvents.id, event.id)).all();

		expect(deliveries).toHaveLength(1);
	});

	it('событие с неизвестным orderId не падает', () => {
		expect(() => handleStripeEvent(completedEvent(randomUUID()))).not.toThrow();
	});
});

describe('подпись вебхука', () => {
	it('битая подпись роняет WebhookSignatureError', () => {
		expect(() => constructStripeEvent('{}', 'bad-signature', config.stripeWebhookSecret)).toThrow(
			WebhookSignatureError
		);
	});
});
