import { error, fail } from '@sveltejs/kit';
import { cancelOrder, getAdminOrderByNumber } from '$lib/server/orders/service';
import { fileUrl } from '$lib/server/storage/files';
import type { Actions, PageServerLoad } from './$types';

function findOrder(number: string) {
	const order = getAdminOrderByNumber(number);

	if (!order) {
		error(404, 'Заказ не найден.');
	}

	return order;
}

export const load: PageServerLoad = ({ params }) => {
	const order = findOrder(params.number);

	return {
		order: {
			...order,
			lines: order.lines.map((line) => ({
				...line,
				stlUrl: line.stlPath ? fileUrl(line.stlPath) : null
			}))
		}
	};
};

export const actions: Actions = {
	cancel: ({ params }) => {
		const order = findOrder(params.number);

		if (order.status === 'paid') {
			return fail(409, { message: 'Оплаченный заказ нельзя отменить здесь.' });
		}

		cancelOrder(order.id);

		return { message: '' };
	}
};
