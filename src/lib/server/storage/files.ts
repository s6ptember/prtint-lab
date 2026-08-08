import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { config } from '$lib/server/config';

const UPLOADS_DIR = 'uploads';

export function fileUrl(storedPath: string): string {
	return `/files/${storedPath.replace(/^\/+/, '')}`;
}

async function writeStorageFile(storedPath: string, data: Buffer): Promise<string> {
	const absolute = join(config.storageDir, storedPath);

	await mkdir(dirname(absolute), { recursive: true });
	await writeFile(absolute, data);

	return storedPath;
}

export async function saveUploadedStl(uploadId: string, data: Buffer): Promise<string> {
	return writeStorageFile(`${UPLOADS_DIR}/${uploadId}.stl`, data);
}

export async function saveAdminAsset(
	subdir: 'models' | 'posters',
	originalName: string,
	data: Buffer
): Promise<string> {
	const extension = extname(originalName).toLowerCase();

	return writeStorageFile(`${subdir}/${randomUUID()}${extension}`, data);
}
