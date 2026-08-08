import { isRedirect } from '@sveltejs/kit';
import { describe, expect, it } from 'vitest';
import { load } from '../src/routes/admin/+layout.server.ts';

type LoadArgs = Parameters<typeof load>[0];

function loadEvent(admin: boolean, pathname: string): LoadArgs {
	return {
		locals: { admin, cartId: 'test-cart' },
		url: new URL(`http://localhost${pathname}`)
	} as unknown as LoadArgs;
}

describe('admin guard', () => {
	it('редиректит неавторизованного на страницу входа', () => {
		let thrown: unknown;

		try {
			load(loadEvent(false, '/admin/products'));
		} catch (caught) {
			thrown = caught;
		}

		expect(isRedirect(thrown)).toBe(true);

		if (isRedirect(thrown)) {
			expect(thrown.status).toBe(303);
			expect(thrown.location).toBe('/admin/login');
		}
	});

	it('не редиректит неавторизованного на самой странице входа', () => {
		expect(load(loadEvent(false, '/admin/login'))).toEqual({ admin: false });
	});

	it('пропускает авторизованного к разделам админки', () => {
		expect(load(loadEvent(true, '/admin/products'))).toEqual({ admin: true });
	});
});
