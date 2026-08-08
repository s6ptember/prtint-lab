import { json } from '@sveltejs/kit';
import { getCart } from '$lib/server/cart/service';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals }) => {
	return json(getCart(locals.cartId));
};
