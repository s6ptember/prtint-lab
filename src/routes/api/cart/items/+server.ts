import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { addCartItem, CartServiceError } from '$lib/server/cart/service';
import { apiError } from '$lib/server/http';
import type { RequestHandler } from './$types';

const MAX_QUANTITY = 20;

const addItemRequest = z.object({
	kind: z.enum(['product', 'custom']),
	productId: z.number().int().positive().optional(),
	uploadId: z.uuid().optional(),
	colorId: z.number().int().positive(),
	targetSizeMm: z.number().int().optional(),
	quantity: z.number().int().min(1).max(MAX_QUANTITY)
});

export const POST: RequestHandler = async ({ request, locals }) => {
	const payload = await request.json().catch(() => null);
	const parsed = addItemRequest.safeParse(payload);

	if (!parsed.success) {
		return apiError(400, 'bad_request', 'Запрос неполный. Обновите страницу и повторите.');
	}

	try {
		return json(addCartItem(locals.cartId, parsed.data));
	} catch (cause) {
		if (cause instanceof CartServiceError) {
			return apiError(cause.status, cause.code, cause.message);
		}

		throw cause;
	}
};
