import { config } from '$lib/server/config';
import { getCart } from '$lib/server/cart/service';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	return { cart: getCart(locals.cartId), currency: config.currency };
};
