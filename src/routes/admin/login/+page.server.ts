import { fail, redirect } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { ADMIN_COOKIE, createAdminSession, verifyAdminPassword } from '$lib/server/auth/admin';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	if (locals.admin) {
		redirect(303, '/admin');
	}
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const formData = await request.formData();
		const password = String(formData.get('password') ?? '');

		if (!verifyAdminPassword(password)) {
			return fail(401, { message: 'Неверный пароль.' });
		}

		const session = createAdminSession();

		cookies.set(ADMIN_COOKIE, session.token, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: !dev,
			expires: session.expiresAt
		});

		redirect(303, '/admin');
	}
};
