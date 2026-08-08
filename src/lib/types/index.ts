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

export type CartLineView = {
	id: number;
	kind: 'product' | 'custom';
	title: string;
	color: ColorView;
	targetSizeMm: number | null;
	quantity: number;
	unitPriceCents: Cents;
	totalCents: Cents;
	previewUrl: string | null;
};

export type CartView = {
	lines: CartLineView[];
	itemsCount: number;
	totalCents: Cents;
	currency: string;
};

export type CustomerInput = {
	name: string;
	phone: string;
	email: string;
	city: string;
	address: string;
	postcode: string;
	comment: string;
};

export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled';

export type ApiError = { error: string; message: string };
