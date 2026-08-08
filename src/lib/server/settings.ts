import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { settings } from '$lib/server/db/schema';

const SETTINGS_ID = 1;

export type Settings = typeof settings.$inferSelect;

export function getSettings(): Settings {
	const row = db.select().from(settings).where(eq(settings.id, SETTINGS_ID)).get();

	if (!row) {
		throw new Error('Настройки не найдены. Запустите npm run db:setup.');
	}

	return row;
}
