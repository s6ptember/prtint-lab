import { eq } from 'drizzle-orm';
import type Stripe from 'stripe';
import { clearCart } from '$lib/server/cart/service';
import { db } from '$lib/server/db';
import { orders, stripeEvents } from '$lib/server/db/schema';
import { stripe } from './stripe';

export class WebhookSignatureError extends Error {}

export function constructStripeEvent(
	payload: string,
	signature: string,
	secret: string
): Stripe.Event {
	try {
		return stripe.webhooks.constructEvent(payload, signature, secret);
	} catch (cause) {
		const message = cause instanceof Error ? cause.message : 'Подпись недействительна.';

		throw new WebhookSignatureError(message);
	}
}

function paymentIntentId(value: Stripe.Checkout.Session['payment_intent']): string | null {
	if (typeof value === 'string') {
		return value;
	}

	return value?.id ?? null;
}

function markPaid(session: Stripe.Checkout.Session): void {
	const orderId = session.client_reference_id ?? session.metadata?.orderId;

	if (!orderId) {
		return;
	}

	const order = db.select().from(orders).where(eq(orders.id, orderId)).get();

	if (!order || order.status === 'paid') {
		return;
	}

	db.update(orders)
		.set({
			status: 'paid',
			paidAt: new Date(),
			stripePaymentIntentId: paymentIntentId(session.payment_intent)
		})
		.where(eq(orders.id, orderId))
		.run();

	const cartId = session.metadata?.cartId;

	if (cartId) {
		clearCart(cartId);
	}
}

function markStatus(orderId: string | undefined, status: 'cancelled' | 'failed'): void {
	if (!orderId) {
		return;
	}

	const order = db.select().from(orders).where(eq(orders.id, orderId)).get();

	if (!order || order.status === 'paid') {
		return;
	}

	db.update(orders).set({ status }).where(eq(orders.id, orderId)).run();
}

export function handleStripeEvent(event: Stripe.Event): void {
	const inserted = db
		.insert(stripeEvents)
		.values({ id: event.id, type: event.type, receivedAt: new Date() })
		.onConflictDoNothing()
		.run();

	if (inserted.changes === 0) {
		return;
	}

	if (event.type === 'checkout.session.completed') {
		markPaid(event.data.object);

		return;
	}

	if (event.type === 'checkout.session.expired') {
		const session = event.data.object;

		markStatus(session.client_reference_id ?? session.metadata?.orderId, 'cancelled');

		return;
	}

	if (event.type === 'payment_intent.payment_failed') {
		const paymentIntent = event.data.object;

		markStatus(paymentIntent.metadata?.orderId, 'failed');
	}
}
