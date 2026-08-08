import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
	assertSizeAllowed,
	customUnitPrice,
	scaleFactor,
	scaledBbox,
	scaledVolumeCm3,
	suggestedSize
} from '../src/lib/domain/pricing.ts';
import type { ModelStats, PricingSettings } from '../src/lib/types/index.ts';

const PRICING: PricingSettings = {
	basePriceCents: 300,
	pricePerCm3Cents: 120,
	minPriceCents: 500,
	minSizeMm: 20,
	maxSizeMm: 250
};

const CUBE_20MM: ModelStats = {
	triangles: 12,
	volumeMm3: 8000,
	bbox: { x: 20, y: 20, z: 20 }
};

const SLIVER: ModelStats = {
	triangles: 12,
	volumeMm3: 0.2,
	bbox: { x: 20, y: 0.1, z: 0.1 }
};

describe('масштабирование', () => {
	it('приводит наибольший габарит к целевому размеру', () => {
		expect(scaleFactor(20, 60)).toBe(3);
		expect(scaleFactor(50, 25)).toBe(0.5);
	});

	it('переводит объём в кубические сантиметры с учётом куба масштаба', () => {
		expect(scaledVolumeCm3(8000, 20, 20)).toBe(8);
		expect(scaledVolumeCm3(8000, 20, 40)).toBe(64);
	});

	it('масштабирует все три габарита одним коэффициентом', () => {
		const scaled = scaledBbox({ triangles: 12, volumeMm3: 1, bbox: { x: 40, y: 20, z: 10 } }, 80);

		expect(scaled).toEqual({ x: 80, y: 40, z: 20 });
	});
});

describe('customUnitPrice', () => {
	it('считает куб 20 мм по формуле из раздела 7', () => {
		expect(customUnitPrice(CUBE_20MM, 20, PRICING)).toBe(1260);
	});

	it('умножает объёмную часть на восемь при удвоении размера', () => {
		const single = customUnitPrice(CUBE_20MM, 20, PRICING) - PRICING.basePriceCents;
		const doubled = customUnitPrice(CUBE_20MM, 40, PRICING) - PRICING.basePriceCents;

		expect(doubled).toBe(single * 8);
	});

	it('упирает крошечную модель в минимальную цену', () => {
		expect(customUnitPrice(SLIVER, 20, PRICING)).toBe(PRICING.minPriceCents);
	});

	it('не зависит от того, по какой оси лежит наибольший габарит', () => {
		const rotated: ModelStats = {
			triangles: CUBE_20MM.triangles,
			volumeMm3: CUBE_20MM.volumeMm3,
			bbox: { x: CUBE_20MM.bbox.z, y: CUBE_20MM.bbox.x, z: CUBE_20MM.bbox.y }
		};

		expect(customUnitPrice(rotated, 120, PRICING)).toBe(customUnitPrice(CUBE_20MM, 120, PRICING));
	});

	it('отклоняет размер вне диапазона', () => {
		expect(() => customUnitPrice(CUBE_20MM, 19, PRICING)).toThrow();
		expect(() => customUnitPrice(CUBE_20MM, 251, PRICING)).toThrow();
	});
});

describe('assertSizeAllowed', () => {
	it('пропускает границы диапазона', () => {
		expect(() => assertSizeAllowed(PRICING.minSizeMm, PRICING)).not.toThrow();
		expect(() => assertSizeAllowed(PRICING.maxSizeMm, PRICING)).not.toThrow();
	});

	it('роняет размер меньше минимума и больше максимума', () => {
		expect(() => assertSizeAllowed(19, PRICING)).toThrow(/от 20 до 250/);
		expect(() => assertSizeAllowed(251, PRICING)).toThrow(/от 20 до 250/);
	});

	it('роняет нечисловой размер', () => {
		expect(() => assertSizeAllowed(Number.NaN, PRICING)).toThrow();
		expect(() => assertSizeAllowed(Number.POSITIVE_INFINITY, PRICING)).toThrow();
	});
});

describe('suggestedSize', () => {
	it('берёт наибольший габарит модели, когда он внутри диапазона', () => {
		expect(suggestedSize({ ...CUBE_20MM, bbox: { x: 41.4, y: 10, z: 8 } }, PRICING)).toBe(41);
	});

	it('зажимает предложение в границы диапазона', () => {
		expect(suggestedSize({ ...CUBE_20MM, bbox: { x: 2, y: 2, z: 2 } }, PRICING)).toBe(20);
		expect(suggestedSize({ ...CUBE_20MM, bbox: { x: 900, y: 2, z: 2 } }, PRICING)).toBe(250);
	});

	it('всегда даёт размер, который проходит assertSizeAllowed', () => {
		fc.assert(
			fc.property(
				fc.double({ min: 0.01, max: 5000, noNaN: true }),
				fc.double({ min: 0.01, max: 5000, noNaN: true }),
				fc.double({ min: 0.01, max: 5000, noNaN: true }),
				(x, y, z) => {
					const size = suggestedSize(
						{ triangles: 12, volumeMm3: 1000, bbox: { x, y, z } },
						PRICING
					);

					expect(() => assertSizeAllowed(size, PRICING)).not.toThrow();
				}
			)
		);
	});
});

describe('инварианты цены', () => {
	const statsArbitrary = fc
		.record({
			volumeMm3: fc.double({ min: 0.001, max: 1_000_000, noNaN: true }),
			x: fc.double({ min: 0.1, max: 1000, noNaN: true }),
			y: fc.double({ min: 0.1, max: 1000, noNaN: true }),
			z: fc.double({ min: 0.1, max: 1000, noNaN: true })
		})
		.map(({ volumeMm3, x, y, z }): ModelStats => ({
			triangles: 12,
			volumeMm3,
			bbox: { x, y, z }
		}));

	const sizeArbitrary = fc.integer({ min: PRICING.minSizeMm, max: PRICING.maxSizeMm });

	it('всегда возвращает целые центы не меньше минимума', () => {
		fc.assert(
			fc.property(statsArbitrary, sizeArbitrary, (stats, size) => {
				const price = customUnitPrice(stats, size, PRICING);

				expect(Number.isInteger(price)).toBe(true);
				expect(price).toBeGreaterThanOrEqual(PRICING.minPriceCents);
			})
		);
	});

	it('не убывает с ростом размера', () => {
		fc.assert(
			fc.property(statsArbitrary, sizeArbitrary, sizeArbitrary, (stats, a, b) => {
				const smaller = Math.min(a, b);
				const bigger = Math.max(a, b);

				expect(customUnitPrice(stats, bigger, PRICING)).toBeGreaterThanOrEqual(
					customUnitPrice(stats, smaller, PRICING)
				);
			})
		);
	});

	it('не зависит от цвета: одинаковые входы дают одинаковую цену', () => {
		fc.assert(
			fc.property(statsArbitrary, sizeArbitrary, (stats, size) => {
				expect(customUnitPrice(stats, size, PRICING)).toBe(customUnitPrice(stats, size, PRICING));
			})
		);
	});
});
