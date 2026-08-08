import { sql } from 'drizzle-orm';
import { db } from './index.ts';
import { colors, products, settings } from './schema.ts';
import { writeSeedAssets } from './assets.ts';

const SEED_COLORS = [
	{ name: 'Графит', hex: '#1C1C1A', sortOrder: 10 },
	{ name: 'Белый', hex: '#FFFFFF', sortOrder: 20 },
	{ name: 'Песочный', hex: '#EFEEE8', sortOrder: 30 },
	{ name: 'Мятный', hex: '#8FD6C7', sortOrder: 40 },
	{ name: 'Хвойный', hex: '#0F4F44', sortOrder: 50 },
	{ name: 'Кирпичный', hex: '#C4452F', sortOrder: 60 }
];

const SEED_PRODUCTS = [
	{
		slug: 'vase-ripple',
		title: 'Ваза «Рябь»',
		description: 'Витая ваза с рифлёной стенкой. Печать PLA, высота 180 мм.',
		priceCents: 3400,
		sortOrder: 10
	},
	{
		slug: 'knot-lamp',
		title: 'Светильник «Узел»',
		description: 'Абажур в форме торического узла. Просвечивает, греется слабо.',
		priceCents: 5900,
		sortOrder: 20
	},
	{
		slug: 'twist-stand',
		title: 'Подставка «Виток»',
		description: 'Подставка под наушники или телефон. Плотная печать, устойчивая база.',
		priceCents: 2600,
		sortOrder: 30
	}
];

function countRows(table: typeof colors | typeof products): number {
	const [row] = db
		.select({ value: sql<number>`count(*)` })
		.from(table)
		.all();

	return row?.value ?? 0;
}

function seed() {
	const assets = writeSeedAssets();
	const now = new Date();

	db.insert(settings)
		.values({ id: 1, heroGlbPath: assets.heroGlbPath, updatedAt: now })
		.onConflictDoUpdate({
			target: settings.id,
			set: { heroGlbPath: assets.heroGlbPath, updatedAt: now }
		})
		.run();

	if (countRows(colors) === 0) {
		db.insert(colors).values(SEED_COLORS).run();
	}

	if (countRows(products) === 0) {
		db.insert(products)
			.values(
				SEED_PRODUCTS.map((product, index) => ({
					...product,
					glbPath: assets.products[index].glbPath,
					posterPath: assets.products[index].posterPath,
					createdAt: now
				}))
			)
			.run();
	}

	console.log(`seed ok: ${countRows(colors)} colors, ${countRows(products)} products`);
}

seed();
