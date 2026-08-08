import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { config } from '$lib/server/config';

const UPLOADS_DIR = 'uploads';

export function fileUrl(storedPath: string): string {
	return `/files/${storedPath.replace(/^\/+/, '')}`;
}

export async function saveUploadedStl(uploadId: string, data: Buffer): Promise<string> {
	const storedPath = `${UPLOADS_DIR}/${uploadId}.stl`;
	const absolute = join(config.storageDir, storedPath);

	await mkdir(dirname(absolute), { recursive: true });
	await writeFile(absolute, data);

	return storedPath;
}
