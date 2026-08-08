import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { CartServiceError, removeCartItem, updateCartItemQuantity } from '$lib/server/cart/service';
import { apiError } from '$lib/server/http';
import type { RequestHandler } from './$types';

const MAX_QUANTITY = 20;

const updateQuantityRequest = z.object({
	quantity: z.number().int().min(1).max(MAX_QUANTITY)
});

function parseItemId(param: string): number | null {
	const id = Number(param);

	return Number.isInteger(id) && id > 0 ? id : null;
}

export const PATCH: RequestHandler = async ({ request, params, locals }) => {
	const itemId = parseItemId(params.id);

	if (itemId === null) {
		return apiError(400, 'bad_request', 'Некорректная позиция корзины.');
	}

	const payload = await request.json().catch(() => null);
	const parsed = updateQuantityRequest.safeParse(payload);

	if (!parsed.success) {
		return apiError(400, 'bad_request', 'Запрос неполный. Обновите страницу и повторите.');
	}

	try {
		return json(updateCartItemQuantity(locals.cartId, itemId, parsed.data.quantity));
	} catch (cause) {
		if (cause instanceof CartServiceError) {
			return apiError(cause.status, cause.code, cause.message);
		}

		throw cause;
	}
};

export const DELETE: RequestHandler = ({ params, locals }) => {
	const itemId = parseItemId(params.id);

	if (itemId === null) {
		return apiError(400, 'bad_request', 'Некорректная позиция корзины.');
	}

	try {
		return json(removeCartItem(locals.cartId, itemId));
	} catch (cause) {
		if (cause instanceof CartServiceError) {
			return apiError(cause.status, cause.code, cause.message);
		}

		throw cause;
	}
};
