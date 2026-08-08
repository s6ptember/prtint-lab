import { fail } from '@sveltejs/kit';
import { z } from 'zod';
import { createColor, listAllColors, updateColor } from '$lib/server/catalog/colors';
import type { Actions, PageServerLoad } from './$types';

type FieldErrors = Record<string, string>;

const colorFieldsSchema = z.object({
	name: z.string().trim().min(1, 'Укажите название.'),
	hex: z
		.string()
		.trim()
		.regex(/^#[0-9a-fA-F]{6}$/, 'Формат: #RRGGBB.'),
	sortOrder: z.coerce.number('Порядок должен быть числом.').int(),
	isActive: z.boolean()
});

function readValues(formData: FormData) {
	return {
		name: String(formData.get('name') ?? ''),
		hex: String(formData.get('hex') ?? ''),
		sortOrder: String(formData.get('sortOrder') ?? '0'),
		isActive: formData.get('isActive') !== null
	};
}

function buildErrors(error: z.ZodError): FieldErrors {
	const errors: FieldErrors = {};

	for (const issue of error.issues) {
		const field = String(issue.path[0]);

		if (!(field in errors)) {
			errors[field] = issue.message;
		}
	}

	return errors;
}

export const load: PageServerLoad = () => {
	return { colors: listAllColors() };
};

export const actions: Actions = {
	create: async ({ request }) => {
		const formData = await request.formData();
		const values = readValues(formData);
		const parsed = colorFieldsSchema.safeParse(values);

		if (!parsed.success) {
			return fail(400, { id: null, values, errors: buildErrors(parsed.error) });
		}

		createColor(parsed.data);

		return { id: null, values: undefined, errors: {} as FieldErrors };
	},
	update: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		const values = readValues(formData);
		const parsed = colorFieldsSchema.safeParse(values);

		if (!Number.isInteger(id)) {
			const errors: FieldErrors = { id: 'Некорректный идентификатор.' };

			return fail(400, { id, values, errors });
		}

		if (!parsed.success) {
			return fail(400, { id, values, errors: buildErrors(parsed.error) });
		}

		updateColor(id, parsed.data);

		return { id, values: undefined, errors: {} as FieldErrors };
	}
};
