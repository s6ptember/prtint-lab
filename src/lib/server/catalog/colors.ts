import { asc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { colors } from '$lib/server/db/schema';
import type { ColorView } from '$lib/types';

export type ColorRow = typeof colors.$inferSelect;

export type ColorInput = {
	name: string;
	hex: string;
	isActive: boolean;
	sortOrder: number;
};

export function listActiveColors(): ColorView[] {
	return db
		.select({ id: colors.id, name: colors.name, hex: colors.hex })
		.from(colors)
		.where(eq(colors.isActive, true))
		.orderBy(asc(colors.sortOrder), asc(colors.id))
		.all();
}

export function listAllColors(): ColorRow[] {
	return db.select().from(colors).orderBy(asc(colors.sortOrder), asc(colors.id)).all();
}

export function createColor(input: ColorInput): void {
	db.insert(colors).values(input).run();
}

export function updateColor(id: number, input: ColorInput): void {
	db.update(colors).set(input).where(eq(colors.id, id)).run();
}
