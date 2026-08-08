import { redirect } from '@sveltejs/kit';
import { ADMIN_COOKIE, destroyAdminSession } from '$lib/server/auth/admin';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ cookies }) => {
	const token = cookies.get(ADMIN_COOKIE);

	if (token) {
		destroyAdminSession(token);
	}

	cookies.delete(ADMIN_COOKIE, { path: '/' });
	redirect(303, '/admin/login');
};
