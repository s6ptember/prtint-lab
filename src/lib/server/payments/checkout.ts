import { config } from '$lib/server/config';
import { setOrderStripeSession } from '$lib/server/orders/service';
import { stripe } from './stripe';

type CheckoutOrder = {
	id: string;
	number: string;
	currency: string;
	lines: { title: string; unitPriceCents: number; quantity: number }[];
};

export async function createCheckoutSession(order: CheckoutOrder, cartId: string): Promise<string> {
	const session = await stripe.checkout.sessions.create({
		mode: 'payment',
		client_reference_id: order.id,
		metadata: { orderId: order.id, cartId },
		payment_intent_data: { metadata: { orderId: order.id } },
		line_items: order.lines.map((line) => ({
			quantity: line.quantity,
			price_data: {
				currency: order.currency,
				unit_amount: line.unitPriceCents,
				product_data: { name: line.title }
			}
		})),
		success_url: `${config.baseUrl}/order/${order.number}`,
		cancel_url: `${config.baseUrl}/checkout?cancelled=1`
	});

	if (!session.url) {
		throw new Error('Stripe не вернул ссылку на оплату.');
	}

	setOrderStripeSession(order.id, session.id);

	return session.url;
}
