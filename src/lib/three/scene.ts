import {
	ACESFilmicToneMapping,
	Box3,
	DirectionalLight,
	Group,
	HemisphereLight,
	Material,
	Mesh,
	MathUtils,
	Object3D,
	PerspectiveCamera,
	PMREMGenerator,
	Scene,
	SRGBColorSpace,
	Texture,
	Vector3,
	WebGLRenderer
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const CAMERA_FOV = 40;
const FIT_MARGIN = 1.4;
const MAX_PIXEL_RATIO = 2;

export type ViewerScene = {
	setContent: (object: Object3D) => void;
	resize: (width: number, height: number) => void;
	start: () => void;
	stop: () => void;
	dispose: () => void;
};

function disposeMaterial(material: Material) {
	for (const value of Object.values(material)) {
		if (value instanceof Texture) {
			value.dispose();
		}
	}

	material.dispose();
}

function disposeObject(object: Object3D) {
	object.traverse((child) => {
		if (!(child instanceof Mesh)) {
			return;
		}

		child.geometry.dispose();

		if (Array.isArray(child.material)) {
			child.material.forEach(disposeMaterial);
		} else if (child.material instanceof Material) {
			disposeMaterial(child.material);
		}
	});
}

export function createViewerScene(canvas: HTMLCanvasElement, autoRotate: boolean): ViewerScene {
	const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;

	const scene = new Scene();
	const pmrem = new PMREMGenerator(renderer);
	const room = new RoomEnvironment();
	const environment = pmrem.fromScene(room, 0.04);
	scene.environment = environment.texture;
	room.dispose();

	const camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.01, 1000);
	camera.position.set(0, 0, 5);

	const key = new DirectionalLight(0xffffff, 2.4);
	key.position.set(4, 6, 5);
	scene.add(key);

	const ambient = new HemisphereLight(0xffffff, 0x2a2a34, 1.4);
	scene.add(ambient);

	const content = new Group();
	scene.add(content);

	const controls = new OrbitControls(camera, canvas);
	controls.enableDamping = true;
	controls.dampingFactor = 0.08;
	controls.enablePan = false;
	controls.autoRotate =
		autoRotate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	controls.autoRotateSpeed = 1.4;

	let frameId = 0;

	function clearContent() {
		for (const child of [...content.children]) {
			content.remove(child);
			disposeObject(child);
		}
	}

	function frameContent() {
		const box = new Box3().setFromObject(content);

		if (box.isEmpty()) {
			return;
		}

		const size = box.getSize(new Vector3());
		const center = box.getCenter(new Vector3());
		content.position.sub(center);

		const radius = Math.max(size.length() / 2, 0.001);
		const distance = (radius * FIT_MARGIN) / Math.sin(MathUtils.degToRad(CAMERA_FOV) / 2);

		camera.position.set(distance * 0.35, distance * 0.28, distance);
		camera.near = distance / 100;
		camera.far = distance * 100;
		camera.updateProjectionMatrix();

		controls.target.set(0, 0, 0);
		controls.minDistance = distance * 0.4;
		controls.maxDistance = distance * 3;
		controls.update();
	}

	return {
		setContent(object) {
			clearContent();
			content.position.set(0, 0, 0);
			content.add(object);
			frameContent();
		},
		resize(width, height) {
			if (width === 0 || height === 0) {
				return;
			}

			renderer.setSize(width, height, false);
			camera.aspect = width / height;
			camera.updateProjectionMatrix();
		},
		start() {
			if (frameId !== 0) {
				return;
			}

			const tick = () => {
				frameId = requestAnimationFrame(tick);
				controls.update();
				renderer.render(scene, camera);
			};

			tick();
		},
		stop() {
			cancelAnimationFrame(frameId);
			frameId = 0;
		},
		dispose() {
			cancelAnimationFrame(frameId);
			frameId = 0;
			clearContent();
			controls.dispose();
			scene.environment = null;
			environment.texture.dispose();
			pmrem.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		}
	};
}
