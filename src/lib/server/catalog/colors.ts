import { asc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { colors } from '$lib/server/db/schema';
import type { ColorView } from '$lib/types';

export function listActiveColors(): ColorView[] {
	return db
		.select({ id: colors.id, name: colors.name, hex: colors.hex })
		.from(colors)
		.where(eq(colors.isActive, true))
		.orderBy(asc(colors.sortOrder), asc(colors.id))
		.all();
}
