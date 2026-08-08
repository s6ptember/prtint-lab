import { error } from '@sveltejs/kit';
import { getOrderByNumber } from '$lib/server/orders/service';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const order = getOrderByNumber(params.number);

	if (!order) {
		error(404, 'Заказ не найден.');
	}

	return { order };
};
