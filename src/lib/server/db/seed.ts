import { sql } from 'drizzle-orm';
import { db } from './index.ts';
import { colors, products, settings } from './schema.ts';
import { writeSeedAssets } from './assets.ts';

const SEED_COLORS = [
	{ name: 'Графит', hex: '#26262b', sortOrder: 10 },
	{ name: 'Молочный', hex: '#f2efe9', sortOrder: 20 },
	{ name: 'Коралл', hex: '#e2553d', sortOrder: 30 },
	{ name: 'Индиго', hex: '#3b4cca', sortOrder: 40 },
	{ name: 'Мята', hex: '#3fb98f', sortOrder: 50 },
	{ name: 'Шафран', hex: '#eaa023', sortOrder: 60 }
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
