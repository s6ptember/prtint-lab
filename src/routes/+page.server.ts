import { config } from '$lib/server/config';
import { listActiveColors } from '$lib/server/catalog/colors';
import { listActiveProducts } from '$lib/server/catalog/products';
import { getSettings } from '$lib/server/settings';
import { fileUrl } from '$lib/server/storage/files';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const settings = getSettings();

	return {
		heroGlbUrl: fileUrl(settings.heroGlbPath),
		currency: config.currency,
		colors: listActiveColors(),
		products: listActiveProducts()
	};
};
