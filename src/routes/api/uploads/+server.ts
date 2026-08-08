import { randomUUID } from 'node:crypto';
import { json } from '@sveltejs/kit';
import { customUnitPrice, suggestedSize } from '$lib/domain/pricing';
import { db } from '$lib/server/db';
import { uploads } from '$lib/server/db/schema';
import { apiError } from '$lib/server/http';
import { getSettings } from '$lib/server/settings';
import { saveUploadedStl } from '$lib/server/storage/files';
import { parseStl } from '$lib/server/stl/parse';
import type { UploadResult } from '$lib/types';
import type { RequestHandler } from './$types';

const FIELD_NAME = 'file';
const ALLOWED_EXTENSION = '.stl';

function tooLargeMessage(maxBytes: number): string {
	return `Файл больше ${Math.round(maxBytes / (1024 * 1024))} МБ. Уменьшите модель и попробуйте снова.`;
}

export const POST: RequestHandler = async ({ request }) => {
	const settings = getSettings();
	const declaredLength = Number(request.headers.get('content-length') ?? 0);

	if (declaredLength > settings.maxUploadBytes) {
		return apiError(413, 'file_too_large', tooLargeMessage(settings.maxUploadBytes));
	}

	const form = await request.formData().catch(() => null);
	const file = form?.get(FIELD_NAME);

	if (!(file instanceof File)) {
		return apiError(400, 'file_missing', 'Файл не пришёл. Выберите модель и повторите загрузку.');
	}

	if (file.size > settings.maxUploadBytes) {
		return apiError(413, 'file_too_large', tooLargeMessage(settings.maxUploadBytes));
	}

	if (!file.name.toLowerCase().endsWith(ALLOWED_EXTENSION)) {
		return apiError(422, 'wrong_format', 'Мы принимаем только файлы STL.');
	}

	const buffer = Buffer.from(await file.arrayBuffer());

	let stats;

	try {
		stats = parseStl(buffer);
	} catch (cause) {
		const message = cause instanceof Error ? cause.message : 'Файл не читается как STL.';

		return apiError(422, 'bad_model', message);
	}

	const uploadId = randomUUID();
	const storedPath = await saveUploadedStl(uploadId, buffer);
	const targetSizeMm = suggestedSize(stats, settings);

	db.insert(uploads)
		.values({
			id: uploadId,
			originalName: file.name,
			storedPath,
			sizeBytes: file.size,
			triangles: stats.triangles,
			volumeMm3: stats.volumeMm3,
			bboxXMm: stats.bbox.x,
			bboxYMm: stats.bbox.y,
			bboxZMm: stats.bbox.z,
			createdAt: new Date()
		})
		.run();

	const result: UploadResult = {
		uploadId,
		stats,
		suggestedSizeMm: targetSizeMm,
		unitPriceCents: customUnitPrice(stats, targetSizeMm, settings)
	};

	return json(result);
};
