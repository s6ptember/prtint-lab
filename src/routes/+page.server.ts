import { config } from '$lib/server/config';
import { listActiveColors } from '$lib/server/catalog/colors';
import { listActiveProducts } from '$lib/server/catalog/products';
import { getSettings } from '$lib/server/settings';
import { fileUrl } from '$lib/server/storage/files';
import type { PricingSettings } from '$lib/types';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const settings = getSettings();
	const pricing: PricingSettings = {
		basePriceCents: settings.basePriceCents,
		pricePerCm3Cents: settings.pricePerCm3Cents,
		minPriceCents: settings.minPriceCents,
		minSizeMm: settings.minSizeMm,
		maxSizeMm: settings.maxSizeMm
	};

	return {
		heroGlbUrl: fileUrl(settings.heroGlbPath),
		currency: config.currency,
		maxUploadBytes: settings.maxUploadBytes,
		pricing,
		colors: listActiveColors(),
		products: listActiveProducts()
	};
};
