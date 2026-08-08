export type Cents = number;

export type PricingSettings = {
	basePriceCents: Cents;
	pricePerCm3Cents: Cents;
	minPriceCents: Cents;
	minSizeMm: number;
	maxSizeMm: number;
};

export type ModelStats = {
	triangles: number;
	volumeMm3: number;
	bbox: { x: number; y: number; z: number };
};

export type UploadResult = {
	uploadId: string;
	stats: ModelStats;
	suggestedSizeMm: number;
	unitPriceCents: Cents;
};

export type ColorView = { id: number; name: string; hex: string };

export type ProductView = {
	id: number;
	slug: string;
	title: string;
	description: string;
	priceCents: Cents;
	glbUrl: string;
	posterUrl: string | null;
};

export type ApiError = { error: string; message: string };
