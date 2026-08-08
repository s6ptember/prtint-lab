import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { error } from '@sveltejs/kit';
import { config } from '$lib/server/config';
import type { RequestHandler } from './$types';

const CONTENT_TYPES: Record<string, string> = {
	'.glb': 'model/gltf-binary',
	'.gltf': 'model/gltf+json',
	'.stl': 'model/stl',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.webp': 'image/webp'
};

function resolveInsideStorage(relativePath: string): string {
	const target = resolve(config.storageDir, relativePath);

	if (target !== config.storageDir && !target.startsWith(config.storageDir + sep)) {
		error(403, 'Доступ к файлу запрещён.');
	}

	return target;
}

export const GET: RequestHandler = async ({ params }) => {
	const target = resolveInsideStorage(params.path);
	const stats = await stat(target).catch(() => null);

	if (!stats?.isFile()) {
		error(404, 'Файл не найден.');
	}

	const body = await readFile(target);

	return new Response(new Uint8Array(body), {
		headers: {
			'content-type': CONTENT_TYPES[extname(target).toLowerCase()] ?? 'application/octet-stream',
			'content-length': String(stats.size),
			'cache-control': 'public, max-age=3600'
		}
	});
};
