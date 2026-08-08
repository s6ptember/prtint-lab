import { randomBytes, timingSafeEqual } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { config } from '$lib/server/config';
import { db } from '$lib/server/db';
import { adminSessions } from '$lib/server/db/schema';

export const ADMIN_COOKIE = 'admin_session';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function verifyAdminPassword(input: string): boolean {
	const expected = Buffer.from(config.adminPassword);
	const provided = Buffer.from(input);

	if (expected.length !== provided.length) {
		return false;
	}

	return timingSafeEqual(expected, provided);
}

export function createAdminSession(): { token: string; expiresAt: Date } {
	const token = randomBytes(32).toString('hex');
	const now = new Date();
	const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

	db.insert(adminSessions).values({ token, createdAt: now, expiresAt }).run();

	return { token, expiresAt };
}

export function destroyAdminSession(token: string): void {
	db.delete(adminSessions).where(eq(adminSessions.token, token)).run();
}
