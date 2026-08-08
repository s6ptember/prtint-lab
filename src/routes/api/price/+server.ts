import { eq } from 'drizzle-orm';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { customUnitPrice } from '$lib/domain/pricing';
import { db } from '$lib/server/db';
import { uploads } from '$lib/server/db/schema';
import { apiError } from '$lib/server/http';
import { getSettings } from '$lib/server/settings';
import type { RequestHandler } from './$types';

const MAX_QUANTITY = 20;

const priceRequest = z.object({
	uploadId: z.uuid(),
	targetSizeMm: z.number().int(),
	quantity: z.number().int().min(1).max(MAX_QUANTITY)
});

export const POST: RequestHandler = async ({ request }) => {
	const payload = await request.json().catch(() => null);
	const parsed = priceRequest.safeParse(payload);

	if (!parsed.success) {
		return apiError(400, 'bad_request', 'Запрос неполный. Обновите страницу и повторите.');
	}

	const upload = db.select().from(uploads).where(eq(uploads.id, parsed.data.uploadId)).get();

	if (!upload) {
		return apiError(404, 'upload_not_found', 'Модель не найдена. Загрузите файл заново.');
	}

	const settings = getSettings();

	try {
		const unitPriceCents = customUnitPrice(
			{
				triangles: upload.triangles,
				volumeMm3: upload.volumeMm3,
				bbox: { x: upload.bboxXMm, y: upload.bboxYMm, z: upload.bboxZMm }
			},
			parsed.data.targetSizeMm,
			settings
		);

		return json({
			unitPriceCents,
			totalCents: unitPriceCents * parsed.data.quantity
		});
	} catch (cause) {
		const message = cause instanceof Error ? cause.message : 'Размер вне допустимого диапазона.';

		return apiError(422, 'bad_size', message);
	}
};
