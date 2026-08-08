import { fail } from '@sveltejs/kit';
import { z } from 'zod';
import { getSettings, updateSettings } from '$lib/server/settings';
import { saveAdminAsset } from '$lib/server/storage/files';
import type { Actions, PageServerLoad } from './$types';

type FieldErrors = Record<string, string>;

const NO_ERRORS: FieldErrors = {};

const settingsFieldsSchema = z
	.object({
		basePriceCents: z.coerce.number('Должно быть числом.').int('Целое число.').min(0),
		pricePerCm3Cents: z.coerce.number('Должно быть числом.').int('Целое число.').min(0),
		minPriceCents: z.coerce.number('Должно быть числом.').int('Целое число.').min(0),
		minSizeMm: z.coerce.number('Должно быть числом.').int('Целое число.').min(1),
		maxSizeMm: z.coerce.number('Должно быть числом.').int('Целое число.').min(1)
	})
	.refine((value) => value.minSizeMm < value.maxSizeMm, {
		message: 'Минимальный размер должен быть меньше максимального.',
		path: ['minSizeMm']
	});

function readValues(formData: FormData) {
	return {
		basePriceCents: String(formData.get('basePriceCents') ?? ''),
		pricePerCm3Cents: String(formData.get('pricePerCm3Cents') ?? ''),
		minPriceCents: String(formData.get('minPriceCents') ?? ''),
		minSizeMm: String(formData.get('minSizeMm') ?? ''),
		maxSizeMm: String(formData.get('maxSizeMm') ?? '')
	};
}

export const load: PageServerLoad = () => {
	return { settings: getSettings() };
};

export const actions: Actions = {
	default: async ({ request }) => {
		const formData = await request.formData();
		const values = readValues(formData);
		const parsed = settingsFieldsSchema.safeParse(values);

		if (!parsed.success) {
			const errors: FieldErrors = {};

			for (const issue of parsed.error.issues) {
				const field = String(issue.path[0]);

				if (!(field in errors)) {
					errors[field] = issue.message;
				}
			}

			return fail(400, { values, errors, message: '' });
		}

		const heroFile = formData.get('heroGlb');
		let heroGlbPath: string | undefined;

		if (heroFile instanceof File && heroFile.size > 0) {
			const settings = getSettings();

			if (heroFile.size > settings.maxUploadBytes) {
				return fail(413, { values, errors: NO_ERRORS, message: 'Файл GLB больше лимита.' });
			}

			heroGlbPath = await saveAdminAsset(
				'models',
				heroFile.name,
				Buffer.from(await heroFile.arrayBuffer())
			);
		}

		updateSettings({ ...parsed.data, ...(heroGlbPath ? { heroGlbPath } : {}) });

		return { values: undefined, errors: NO_ERRORS, message: '' };
	}
};
