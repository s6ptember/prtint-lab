import { randomUUID } from 'node:crypto';
import type { Handle } from '@sveltejs/kit';
import { and, eq, gt, lt } from 'drizzle-orm';
import { ADMIN_COOKIE } from '$lib/server/auth/admin';
import { db } from '$lib/server/db';
import { adminSessions, carts } from '$lib/server/db/schema';

const CART_COOKIE = 'cart_id';
const CART_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function ensureCart(cookies: Parameters<Handle>[0]['event']['cookies']): string {
	const existing = cookies.get(CART_COOKIE);

	if (existing) {
		const found = db.select({ id: carts.id }).from(carts).where(eq(carts.id, existing)).get();

		if (found) {
			return found.id;
		}
	}

	const id = randomUUID();
	const now = new Date();
	db.insert(carts).values({ id, createdAt: now, updatedAt: now }).run();
	cookies.set(CART_COOKIE, id, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: CART_MAX_AGE_SECONDS
	});

	return id;
}

function readAdmin(cookies: Parameters<Handle>[0]['event']['cookies']): boolean {
	const now = new Date();
	db.delete(adminSessions).where(lt(adminSessions.expiresAt, now)).run();

	const token = cookies.get(ADMIN_COOKIE);

	if (!token) {
		return false;
	}

	const session = db
		.select({ token: adminSessions.token })
		.from(adminSessions)
		.where(and(eq(adminSessions.token, token), gt(adminSessions.expiresAt, now)))
		.get();

	return session !== undefined;
}

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.cartId = ensureCart(event.cookies);
	event.locals.admin = readAdmin(event.cookies);

	return resolve(event);
};
