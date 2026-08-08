import { config } from '$lib/server/config';
import { listOrders } from '$lib/server/orders/service';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => {
	const status = url.searchParams.get('status');

	return { orders: listOrders(status), currency: config.currency, status };
};
