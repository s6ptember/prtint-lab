import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parseStl } from '../src/lib/server/stl/parse.ts';

function fixture(name: string): Buffer {
	return readFileSync(fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url)));
}

const EXPECTED_VOLUME_MM3 = 8000;
const VOLUME_TOLERANCE = EXPECTED_VOLUME_MM3 * 0.001;

describe('parseStl на бинарном файле', () => {
	it('читает куб 20 мм: 12 треугольников, объём и габариты', () => {
		const stats = parseStl(fixture('cube-bin.stl'));

		expect(stats.triangles).toBe(12);
		expect(Math.abs(stats.volumeMm3 - EXPECTED_VOLUME_MM3)).toBeLessThan(VOLUME_TOLERANCE);
		expect(stats.bbox).toEqual({ x: 20, y: 20, z: 20 });
	});
});

describe('parseStl на ASCII-файле', () => {
	it('даёт тот же результат, что и бинарный куб', () => {
		const ascii = parseStl(fixture('cube-ascii.stl'));
		const binary = parseStl(fixture('cube-bin.stl'));

		expect(ascii.triangles).toBe(binary.triangles);
		expect(ascii.bbox).toEqual(binary.bbox);
		expect(Math.abs(ascii.volumeMm3 - binary.volumeMm3)).toBeLessThan(VOLUME_TOLERANCE);
	});
});

describe('parseStl на плохом вводе', () => {
	it('роняет битый файл', () => {
		expect(() => parseStl(fixture('broken.stl'))).toThrow(/STL/);
	});

	it('роняет файл без треугольников', () => {
		const empty = Buffer.alloc(84);
		empty.writeUInt32LE(0, 80);

		expect(() => parseStl(empty)).toThrow(/треугольник/);
	});

	it('роняет пустой файл', () => {
		expect(() => parseStl(Buffer.alloc(0))).toThrow();
	});

	it('роняет модель с ничтожным объёмом', () => {
		const flat = [
			'solid flat',
			'  facet normal 0 0 1',
			'    outer loop',
			'      vertex 0 0 0',
			'      vertex 1 0 0',
			'      vertex 0 1 0',
			'    endloop',
			'  endfacet',
			'endsolid flat'
		].join('\n');

		expect(() => parseStl(Buffer.from(flat, 'utf8'))).toThrow(/мм³/);
	});

	it('роняет ASCII-файл с нечисловой вершиной', () => {
		const garbage = [
			'solid junk',
			'  facet normal 0 0 1',
			'    outer loop',
			'      vertex 0 0 0',
			'      vertex abc 0 0',
			'      vertex 0 1 0',
			'    endloop',
			'  endfacet',
			'endsolid junk'
		].join('\n');

		expect(() => parseStl(Buffer.from(garbage, 'utf8'))).toThrow(/STL/);
	});
});
