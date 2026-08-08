import type { Cents, ModelStats, PricingSettings } from '$lib/types';

const MM3_IN_CM3 = 1000;

function bboxMaxMm(stats: ModelStats): number {
	return Math.max(stats.bbox.x, stats.bbox.y, stats.bbox.z);
}

export function scaleFactor(bboxMax: number, targetSizeMm: number): number {
	return targetSizeMm / bboxMax;
}

export function scaledVolumeCm3(volumeMm3: number, bboxMax: number, targetSizeMm: number): number {
	const scale = scaleFactor(bboxMax, targetSizeMm);

	return (volumeMm3 * scale ** 3) / MM3_IN_CM3;
}

export function scaledBbox(stats: ModelStats, targetSizeMm: number): ModelStats['bbox'] {
	const factor = scaleFactor(bboxMaxMm(stats), targetSizeMm);

	return {
		x: stats.bbox.x * factor,
		y: stats.bbox.y * factor,
		z: stats.bbox.z * factor
	};
}

export function assertSizeAllowed(targetSizeMm: number, pricing: PricingSettings): void {
	const allowed =
		Number.isFinite(targetSizeMm) &&
		targetSizeMm >= pricing.minSizeMm &&
		targetSizeMm <= pricing.maxSizeMm;

	if (!allowed) {
		throw new Error(`Размер должен быть от ${pricing.minSizeMm} до ${pricing.maxSizeMm} мм.`);
	}
}

export function customUnitPrice(
	stats: ModelStats,
	targetSizeMm: number,
	pricing: PricingSettings
): Cents {
	assertSizeAllowed(targetSizeMm, pricing);

	const volumeCm3 = scaledVolumeCm3(stats.volumeMm3, bboxMaxMm(stats), targetSizeMm);
	const raw = pricing.basePriceCents + Math.round(volumeCm3 * pricing.pricePerCm3Cents);

	return Math.max(raw, pricing.minPriceCents);
}

export function suggestedSize(stats: ModelStats, pricing: PricingSettings): number {
	const rounded = Math.round(bboxMaxMm(stats));

	return Math.min(pricing.maxSizeMm, Math.max(pricing.minSizeMm, rounded));
}
