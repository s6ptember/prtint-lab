import { Color, DoubleSide, Mesh, MeshStandardMaterial, Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';

export type ModelKind = 'glb' | 'stl';

async function toArrayBuffer(source: string | Blob): Promise<ArrayBuffer> {
	if (typeof source !== 'string') {
		return source.arrayBuffer();
	}

	const response = await fetch(source);

	if (!response.ok) {
		throw new Error(`Не удалось загрузить модель: ${response.status}`);
	}

	return response.arrayBuffer();
}

export async function loadModel(
	source: string | Blob,
	kind: ModelKind,
	color: string
): Promise<Object3D> {
	const buffer = await toArrayBuffer(source);

	if (kind === 'glb') {
		const gltf = await new GLTFLoader().parseAsync(buffer, '');

		return gltf.scene;
	}

	const geometry = new STLLoader().parse(buffer);
	geometry.computeVertexNormals();

	const material = new MeshStandardMaterial({
		color: new Color(color),
		metalness: 0.05,
		roughness: 0.6,
		side: DoubleSide
	});

	return new Mesh(geometry, material);
}

export function recolorModel(object: Object3D, color: string) {
	object.traverse((child) => {
		if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
			child.material.color.set(color);
		}
	});
}
