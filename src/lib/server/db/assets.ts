import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../config.ts';

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../../..');
const HERO_SOURCE_GLB = join(REPO_ROOT, 'seed-assets/hero.glb');

type Vec3 = [number, number, number];
type Surface = (u: number, v: number) => Vec3;

const GLB_MAGIC = 0x46546c67;
const GLB_VERSION = 2;
const CHUNK_JSON = 0x4e4f534a;
const CHUNK_BIN = 0x004e4942;
const COMPONENT_FLOAT = 5126;
const COMPONENT_USHORT = 5123;
const TARGET_ARRAY_BUFFER = 34962;
const TARGET_ELEMENT_ARRAY_BUFFER = 34963;
const GRID_STEPS = 64;
const NORMAL_EPSILON = 1e-4;

function subtract(a: Vec3, b: Vec3): Vec3 {
	return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross(a: Vec3, b: Vec3): Vec3 {
	return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function normalize(a: Vec3): Vec3 {
	const length = Math.hypot(a[0], a[1], a[2]);

	return length < NORMAL_EPSILON ? [0, 1, 0] : [a[0] / length, a[1] / length, a[2] / length];
}

function surfaceNormal(surface: Surface, u: number, v: number): Vec3 {
	const du = subtract(surface(u + NORMAL_EPSILON, v), surface(u - NORMAL_EPSILON, v));
	const dv = subtract(surface(u, v + NORMAL_EPSILON), surface(u, v - NORMAL_EPSILON));

	return normalize(cross(du, dv));
}

function tessellate(surface: Surface) {
	const positions = new Float32Array((GRID_STEPS + 1) * (GRID_STEPS + 1) * 3);
	const normals = new Float32Array(positions.length);
	const indices = new Uint16Array(GRID_STEPS * GRID_STEPS * 6);
	let vertexCursor = 0;
	let indexCursor = 0;

	for (let i = 0; i <= GRID_STEPS; i += 1) {
		for (let j = 0; j <= GRID_STEPS; j += 1) {
			const u = i / GRID_STEPS;
			const v = j / GRID_STEPS;
			const point = surface(u, v);
			const normal = surfaceNormal(surface, u, v);

			positions.set(point, vertexCursor);
			normals.set(normal, vertexCursor);
			vertexCursor += 3;
		}
	}

	for (let i = 0; i < GRID_STEPS; i += 1) {
		for (let j = 0; j < GRID_STEPS; j += 1) {
			const a = i * (GRID_STEPS + 1) + j;
			const b = a + GRID_STEPS + 1;

			indices.set([a, b, a + 1, a + 1, b, b + 1], indexCursor);
			indexCursor += 6;
		}
	}

	return { positions, normals, indices };
}

function bounds(positions: Float32Array) {
	const min: Vec3 = [Infinity, Infinity, Infinity];
	const max: Vec3 = [-Infinity, -Infinity, -Infinity];

	for (let i = 0; i < positions.length; i += 3) {
		for (let axis = 0; axis < 3; axis += 1) {
			min[axis] = Math.min(min[axis], positions[i + axis]);
			max[axis] = Math.max(max[axis], positions[i + axis]);
		}
	}

	return { min, max };
}

function hexToLinearRgb(hex: string): Vec3 {
	const value = hex.replace('#', '');
	const channels: Vec3 = [
		parseInt(value.slice(0, 2), 16) / 255,
		parseInt(value.slice(2, 4), 16) / 255,
		parseInt(value.slice(4, 6), 16) / 255
	];

	return channels.map((channel) => Math.pow(channel, 2.2)) as Vec3;
}

function padTo4(buffer: Buffer, filler: number): Buffer {
	const remainder = buffer.length % 4;

	return remainder === 0 ? buffer : Buffer.concat([buffer, Buffer.alloc(4 - remainder, filler)]);
}

function packGlb(surface: Surface, hex: string): Buffer {
	const { positions, normals, indices } = tessellate(surface);
	const { min, max } = bounds(positions);
	const positionBytes = Buffer.from(positions.buffer, positions.byteOffset, positions.byteLength);
	const normalBytes = Buffer.from(normals.buffer, normals.byteOffset, normals.byteLength);
	const indexBytes = Buffer.from(indices.buffer, indices.byteOffset, indices.byteLength);
	const binary = Buffer.concat([positionBytes, normalBytes, indexBytes]);

	const gltf = {
		asset: { version: '2.0', generator: 'printlab-seed' },
		scene: 0,
		scenes: [{ nodes: [0] }],
		nodes: [{ mesh: 0 }],
		meshes: [
			{
				primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }]
			}
		],
		materials: [
			{
				name: 'printlab',
				doubleSided: true,
				pbrMetallicRoughness: {
					baseColorFactor: [...hexToLinearRgb(hex), 1],
					metallicFactor: 0.15,
					roughnessFactor: 0.55
				}
			}
		],
		accessors: [
			{
				bufferView: 0,
				componentType: COMPONENT_FLOAT,
				count: positions.length / 3,
				type: 'VEC3',
				min,
				max
			},
			{
				bufferView: 1,
				componentType: COMPONENT_FLOAT,
				count: normals.length / 3,
				type: 'VEC3'
			},
			{
				bufferView: 2,
				componentType: COMPONENT_USHORT,
				count: indices.length,
				type: 'SCALAR'
			}
		],
		bufferViews: [
			{
				buffer: 0,
				byteOffset: 0,
				byteLength: positionBytes.length,
				target: TARGET_ARRAY_BUFFER
			},
			{
				buffer: 0,
				byteOffset: positionBytes.length,
				byteLength: normalBytes.length,
				target: TARGET_ARRAY_BUFFER
			},
			{
				buffer: 0,
				byteOffset: positionBytes.length + normalBytes.length,
				byteLength: indexBytes.length,
				target: TARGET_ELEMENT_ARRAY_BUFFER
			}
		],
		buffers: [{ byteLength: binary.length }]
	};

	const jsonChunk = padTo4(Buffer.from(JSON.stringify(gltf), 'utf8'), 0x20);
	const binChunk = padTo4(binary, 0x00);
	const header = Buffer.alloc(12);
	header.writeUInt32LE(GLB_MAGIC, 0);
	header.writeUInt32LE(GLB_VERSION, 4);
	header.writeUInt32LE(12 + 8 + jsonChunk.length + 8 + binChunk.length, 8);

	const jsonHeader = Buffer.alloc(8);
	jsonHeader.writeUInt32LE(jsonChunk.length, 0);
	jsonHeader.writeUInt32LE(CHUNK_JSON, 4);

	const binHeader = Buffer.alloc(8);
	binHeader.writeUInt32LE(binChunk.length, 0);
	binHeader.writeUInt32LE(CHUNK_BIN, 4);

	return Buffer.concat([header, jsonHeader, jsonChunk, binHeader, binChunk]);
}

function torusKnot(p: number, q: number, tube: number): Surface {
	return (u, v) => {
		const t = u * Math.PI * 2;
		const angle = v * Math.PI * 2;
		const radius = 2 + Math.cos(q * t);
		const center: Vec3 = [radius * Math.cos(p * t), radius * Math.sin(p * t), -Math.sin(q * t)];
		const next: Vec3 = [
			(2 + Math.cos(q * (t + 0.01))) * Math.cos(p * (t + 0.01)),
			(2 + Math.cos(q * (t + 0.01))) * Math.sin(p * (t + 0.01)),
			-Math.sin(q * (t + 0.01))
		];
		const tangent = normalize(subtract(next, center));
		const normal = normalize(cross(tangent, [0, 0, 1]));
		const binormal = normalize(cross(tangent, normal));

		return [
			center[0] + tube * (Math.cos(angle) * normal[0] + Math.sin(angle) * binormal[0]),
			center[1] + tube * (Math.cos(angle) * normal[1] + Math.sin(angle) * binormal[1]),
			center[2] + tube * (Math.cos(angle) * normal[2] + Math.sin(angle) * binormal[2])
		];
	};
}

function ripplingVase(ribs: number, amplitude: number): Surface {
	return (u, v) => {
		const height = v * 4 - 2;
		const angle = u * Math.PI * 2;
		const profile = 1.15 + 0.55 * Math.sin(v * Math.PI) + amplitude * Math.cos(ribs * angle);

		return [profile * Math.cos(angle), height, profile * Math.sin(angle)];
	};
}

function twistedTorus(twists: number): Surface {
	return (u, v) => {
		const major = u * Math.PI * 2;
		const minor = v * Math.PI * 2 + twists * major;
		const radius = 2 + 0.8 * Math.cos(minor);

		return [radius * Math.cos(major), 0.8 * Math.sin(minor), radius * Math.sin(major)];
	};
}

function poster(background: string, mark: string, title: string): string {
	return [
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600"',
		` role="img" aria-label="${title}">`,
		'<defs><pattern id="plate" width="32" height="32" patternUnits="userSpaceOnUse">',
		'<path d="M32 0H0V32" fill="none" stroke="#1C1C1A" stroke-opacity="0.07" stroke-width="1"/>',
		'</pattern></defs>',
		`<rect width="800" height="600" fill="${background}"/>`,
		'<rect width="800" height="600" fill="url(#plate)"/>',
		`<g transform="translate(400 288) scale(15) translate(-12 -12)" fill="none" stroke="${mark}"`,
		' stroke-width="1" stroke-linejoin="round">',
		'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17.5 9 5 9-5"/>',
		'</g>',
		`<g stroke="${mark}" stroke-opacity="0.35" stroke-width="4">`,
		'<path d="M96 528h608"/><path d="M96 542h608"/><path d="M96 556h608"/>',
		'</g>',
		'</svg>'
	].join('');
}

function writeAsset(relativePath: string, contents: Buffer | string): string {
	const absolute = join(config.storageDir, relativePath);
	mkdirSync(dirname(absolute), { recursive: true });
	writeFileSync(absolute, contents);

	return relativePath;
}

export function writeSeedAssets() {
	return {
		heroGlbPath: writeAsset('models/hero.glb', readFileSync(HERO_SOURCE_GLB)),
		products: [
			{
				glbPath: writeAsset('models/vase-ripple.glb', packGlb(ripplingVase(9, 0.18), '#EFEEE8')),
				posterPath: writeAsset('posters/vase-ripple.svg', poster('#F5F5F1', '#1C1C1A', 'Ваза'))
			},
			{
				glbPath: writeAsset('models/knot-lamp.glb', packGlb(torusKnot(3, 4, 0.5), '#0F4F44')),
				posterPath: writeAsset('posters/knot-lamp.svg', poster('#EFEEE8', '#0F4F44', 'Светильник'))
			},
			{
				glbPath: writeAsset('models/twist-stand.glb', packGlb(twistedTorus(3), '#1C1C1A')),
				posterPath: writeAsset('posters/twist-stand.svg', poster('#1C1C1A', '#8FD6C7', 'Подставка'))
			}
		]
	};
}
