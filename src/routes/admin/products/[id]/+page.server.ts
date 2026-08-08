import { error, fail, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { getProduct, updateProduct } from '$lib/server/catalog/products';
import { config } from '$lib/server/config';
import { getSettings } from '$lib/server/settings';
import { saveAdminAsset } from '$lib/server/storage/files';
import type { Actions, PageServerLoad } from './$types';

const productFieldsSchema = z.object({
	slug: z
		.string()
		.trim()
		.min(1, 'Укажите slug.')
		.regex(/^[a-z0-9-]+$/, 'Только строчные латинские буквы, цифры и дефис.'),
	title: z.string().trim().min(1, 'Укажите название.'),
	description: z.string().trim(),
	priceCents: z.coerce
		.number('Цена должна быть числом.')
		.int('Цена должна быть целым числом центов.')
		.min(0, 'Цена не может быть отрицательной.'),
	sortOrder: z.coerce.number('Порядок должен быть числом.').int(),
	isActive: z.boolean()
});

type FieldErrors = Record<string, string>;

const NO_ERRORS: FieldErrors = {};

function readValues(formData: FormData) {
	return {
		slug: String(formData.get('slug') ?? ''),
		title: String(formData.get('title') ?? ''),
		description: String(formData.get('description') ?? ''),
		priceCents: String(formData.get('priceCents') ?? ''),
		sortOrder: String(formData.get('sortOrder') ?? '0'),
		isActive: formData.get('isActive') !== null
	};
}

function findProduct(idParam: string) {
	const id = Number(idParam);
	const product = Number.isInteger(id) ? getProduct(id) : undefined;

	if (!product) {
		error(404, 'Товар не найден.');
	}

	return product;
}

export const load: PageServerLoad = ({ params }) => {
	return { product: findProduct(params.id), currency: config.currency };
};

export const actions: Actions = {
	update: async ({ request, params }) => {
		const product = findProduct(params.id);
		const formData = await request.formData();
		const values = readValues(formData);
		const parsed = productFieldsSchema.safeParse(values);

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

		const settings = getSettings();
		let glbPath = product.glbPath;
		const glbFile = formData.get('glb');

		if (glbFile instanceof File && glbFile.size > 0) {
			if (glbFile.size > settings.maxUploadBytes) {
				return fail(413, {
					values,
					errors: NO_ERRORS,
					message: 'Файл GLB больше допустимого размера.'
				});
			}

			glbPath = await saveAdminAsset(
				'models',
				glbFile.name,
				Buffer.from(await glbFile.arrayBuffer())
			);
		}

		let posterPath = product.posterPath;
		const posterFile = formData.get('poster');

		if (posterFile instanceof File && posterFile.size > 0) {
			if (posterFile.size > settings.maxUploadBytes) {
				return fail(413, {
					values,
					errors: NO_ERRORS,
					message: 'Файл постера больше допустимого размера.'
				});
			}

			posterPath = await saveAdminAsset(
				'posters',
				posterFile.name,
				Buffer.from(await posterFile.arrayBuffer())
			);
		}

		try {
			updateProduct(product.id, { ...parsed.data, glbPath, posterPath });
		} catch {
			return fail(400, {
				values,
				errors: NO_ERRORS,
				message: 'Товар с таким slug уже существует.'
			});
		}

		redirect(303, '/admin/products');
	}
};
