import type { ModelStats } from '$lib/types';

const HEADER_BYTES = 80;
const COUNT_BYTES = 4;
const TRIANGLE_BYTES = 50;
const NORMAL_BYTES = 12;
const MAX_TRIANGLES = 1_000_000;
const MIN_VOLUME_MM3 = 1;

type Vertex = [number, number, number];

function unreadable(): never {
	throw new Error('Файл не читается как STL. Проверьте, что это модель, а не архив или картинка.');
}

function isBinary(buffer: Buffer): boolean {
	if (buffer.length < HEADER_BYTES + COUNT_BYTES) {
		return false;
	}

	const declared = buffer.readUInt32LE(HEADER_BYTES);

	return HEADER_BYTES + COUNT_BYTES + TRIANGLE_BYTES * declared === buffer.length;
}

function readBinary(buffer: Buffer): Vertex[] {
	const count = buffer.readUInt32LE(HEADER_BYTES);
	const vertices: Vertex[] = [];

	for (let index = 0; index < count; index += 1) {
		const base = HEADER_BYTES + COUNT_BYTES + index * TRIANGLE_BYTES + NORMAL_BYTES;

		for (let corner = 0; corner < 3; corner += 1) {
			const offset = base + corner * 12;
			vertices.push([
				buffer.readFloatLE(offset),
				buffer.readFloatLE(offset + 4),
				buffer.readFloatLE(offset + 8)
			]);
		}
	}

	return vertices;
}

function readAscii(buffer: Buffer): Vertex[] {
	const text = buffer.toString('utf8');

	if (!/^\s*solid\b/i.test(text)) {
		unreadable();
	}

	const pattern = /vertex\s+(\S+)\s+(\S+)\s+(\S+)/gi;
	const vertices: Vertex[] = [];

	for (const match of text.matchAll(pattern)) {
		const vertex: Vertex = [Number(match[1]), Number(match[2]), Number(match[3])];

		if (vertex.some((value) => !Number.isFinite(value))) {
			unreadable();
		}

		vertices.push(vertex);
	}

	if (vertices.length % 3 !== 0) {
		unreadable();
	}

	return vertices;
}

function signedVolume(a: Vertex, b: Vertex, c: Vertex): number {
	const cross: Vertex = [
		b[1] * c[2] - b[2] * c[1],
		b[2] * c[0] - b[0] * c[2],
		b[0] * c[1] - b[1] * c[0]
	];

	return (a[0] * cross[0] + a[1] * cross[1] + a[2] * cross[2]) / 6;
}

export function parseStl(buffer: Buffer): ModelStats {
	const vertices = isBinary(buffer) ? readBinary(buffer) : readAscii(buffer);
	const triangles = vertices.length / 3;

	if (triangles === 0) {
		throw new Error('В файле нет ни одного треугольника. Экспортируйте модель заново.');
	}

	if (triangles > MAX_TRIANGLES) {
		throw new Error(
			`В модели ${triangles} треугольников. Мы принимаем до ${MAX_TRIANGLES}. Упростите сетку.`
		);
	}

	const min: Vertex = [Infinity, Infinity, Infinity];
	const max: Vertex = [-Infinity, -Infinity, -Infinity];
	let volume = 0;

	for (let index = 0; index < triangles; index += 1) {
		const a = vertices[index * 3];
		const b = vertices[index * 3 + 1];
		const c = vertices[index * 3 + 2];

		volume += signedVolume(a, b, c);

		for (const vertex of [a, b, c]) {
			for (let axis = 0; axis < 3; axis += 1) {
				min[axis] = Math.min(min[axis], vertex[axis]);
				max[axis] = Math.max(max[axis], vertex[axis]);
			}
		}
	}

	const volumeMm3 = Math.abs(volume);

	if (volumeMm3 < MIN_VOLUME_MM3) {
		throw new Error('Объём модели меньше 1 мм³. Проверьте масштаб файла.');
	}

	return {
		triangles,
		volumeMm3,
		bbox: { x: max[0] - min[0], y: max[1] - min[1], z: max[2] - min[2] }
	};
}
