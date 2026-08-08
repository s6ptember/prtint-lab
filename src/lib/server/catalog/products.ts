import { asc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { products } from '$lib/server/db/schema';
import { fileUrl } from '$lib/server/storage/files';
import type { ProductView } from '$lib/types';

export type ProductRow = typeof products.$inferSelect;

export type ProductInput = {
	slug: string;
	title: string;
	description: string;
	priceCents: number;
	glbPath: string;
	posterPath: string | null;
	isActive: boolean;
	sortOrder: number;
};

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

export function listAllProducts(): ProductRow[] {
	return db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id)).all();
}

export function getProduct(id: number): ProductRow | undefined {
	return db.select().from(products).where(eq(products.id, id)).get();
}

export function createProduct(input: ProductInput): void {
	db.insert(products)
		.values({ ...input, createdAt: new Date() })
		.run();
}

export function updateProduct(id: number, input: ProductInput): void {
	db.update(products).set(input).where(eq(products.id, id)).run();
}
