import { getCart } from '$lib/server/cart/service';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => {
	return { cartItemsCount: getCart(locals.cartId).itemsCount };
};
