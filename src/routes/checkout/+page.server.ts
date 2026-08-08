import { fail, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { getCart } from '$lib/server/cart/service';
import { config } from '$lib/server/config';
import { createOrder, OrderServiceError } from '$lib/server/orders/service';
import { createCheckoutSession } from '$lib/server/payments/checkout';
import type { Actions, PageServerLoad } from './$types';

const customerInputSchema = z.object({
	name: z.string().trim().min(1, 'Укажите имя.'),
	phone: z.string().trim().min(5, 'Укажите телефон.'),
	email: z.email('Введите корректный email.'),
	city: z.string().trim().min(1, 'Укажите город.'),
	address: z.string().trim().min(1, 'Укажите адрес.'),
	postcode: z.string().trim().min(1, 'Укажите индекс.'),
	comment: z.string().trim().default('')
});

export const load: PageServerLoad = ({ locals, url }) => {
	return {
		cart: getCart(locals.cartId),
		currency: config.currency,
		cancelled: url.searchParams.has('cancelled')
	};
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const formData = await request.formData();
		const values = {
			name: String(formData.get('name') ?? ''),
			phone: String(formData.get('phone') ?? ''),
			email: String(formData.get('email') ?? ''),
			city: String(formData.get('city') ?? ''),
			address: String(formData.get('address') ?? ''),
			postcode: String(formData.get('postcode') ?? ''),
			comment: String(formData.get('comment') ?? '')
		};

		const parsed = customerInputSchema.safeParse(values);

		if (!parsed.success) {
			const errors: Record<string, string> = {};

			for (const issue of parsed.error.issues) {
				const field = String(issue.path[0]);

				if (!(field in errors)) {
					errors[field] = issue.message;
				}
			}

			return fail(400, { values, errors, message: '' });
		}

		let order;

		try {
			order = createOrder(locals.cartId, parsed.data);
		} catch (cause) {
			if (cause instanceof OrderServiceError) {
				return fail(cause.status, {
					values,
					errors: {} as Record<string, string>,
					message: cause.message
				});
			}

			throw cause;
		}

		const sessionUrl = await createCheckoutSession(
			{ id: order.id, number: order.number, currency: order.currency, lines: order.lines },
			locals.cartId
		);

		redirect(303, sessionUrl);
	}
};
