import { asc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { products } from '$lib/server/db/schema';
import { fileUrl } from '$lib/server/storage/files';
import type { ProductView } from '$lib/types';

export function listActiveProducts(): ProductView[] {
	return db
		.select()
		.from(products)
		.where(eq(products.isActive, true))
		.orderBy(asc(products.sortOrder), asc(products.id))
		.all()
		.map((row) => ({
			id: row.id,
			slug: row.slug,
			title: row.title,
			description: row.description,
			priceCents: row.priceCents,
			glbUrl: fileUrl(row.glbPath),
			posterUrl: row.posterPath === null ? null : fileUrl(row.posterPath)
		}));
}
