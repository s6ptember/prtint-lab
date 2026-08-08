import { json } from '@sveltejs/kit';
import { config } from '$lib/server/config';
import {
	constructStripeEvent,
	handleStripeEvent,
	WebhookSignatureError
} from '$lib/server/payments/webhook';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	const signature = request.headers.get('stripe-signature');
	const payload = await request.text();

	if (!signature) {
		return json({ error: 'bad_signature', message: 'Подпись отсутствует.' }, { status: 400 });
	}

	let event;

	try {
		event = constructStripeEvent(payload, signature, config.stripeWebhookSecret);
	} catch (cause) {
		if (cause instanceof WebhookSignatureError) {
			return json({ error: 'bad_signature', message: 'Подпись недействительна.' }, { status: 400 });
		}

		throw cause;
	}

	try {
		handleStripeEvent(event);
	} catch {
		return json({ error: 'internal', message: 'Внутренняя ошибка.' }, { status: 500 });
	}

	return json({ received: true });
};
