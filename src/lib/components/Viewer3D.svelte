<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import Spinner from '$lib/ui/Spinner.svelte';
	import type { Object3D } from 'three';
	import type { ModelKind } from '$lib/three/load';
	import type { ViewerScene } from '$lib/three/scene';

	type Props = {
		src: string | Blob;
		kind: ModelKind;
		color?: string;
		autoRotate?: boolean;
		class?: string;
	};

	let { src, kind, color = '#8a8a99', autoRotate = false, class: className = '' }: Props = $props();

	let container: HTMLDivElement | undefined = $state();
	let canvas: HTMLCanvasElement | undefined = $state();
	let viewer: ViewerScene | undefined = $state();
	let loading = $state(true);
	let failed = $state(false);

	let current: Object3D | undefined;
	let recolor: ((object: Object3D, color: string) => void) | undefined;

	onMount(() => {
		let cancelled = false;
		let observer: ResizeObserver | undefined;

		const boot = async () => {
			const { createViewerScene } = await import('$lib/three/scene');

			if (cancelled || !canvas || !container) {
				return;
			}

			const scene = createViewerScene(canvas, autoRotate);
			scene.resize(container.clientWidth, container.clientHeight);
			scene.start();

			observer = new ResizeObserver(([entry]) => {
				scene.resize(entry.contentRect.width, entry.contentRect.height);
			});
			observer.observe(container);

			viewer = scene;
		};

		boot();

		return () => {
			cancelled = true;
			observer?.disconnect();
			viewer?.stop();
			viewer?.dispose();
			viewer = undefined;
			current = undefined;
		};
	});

	$effect(() => {
		const scene = viewer;
		const source = src;
		const modelKind = kind;

		if (!scene) {
			return;
		}

		let cancelled = false;
		loading = true;
		failed = false;

		const load = async () => {
			try {
				const three = await import('$lib/three/load');
				const object = await three.loadModel(
					source,
					modelKind,
					untrack(() => color)
				);

				if (cancelled) {
					return;
				}

				recolor = three.recolorModel;
				current = object;
				scene.setContent(object);
				loading = false;
			} catch {
				if (!cancelled) {
					loading = false;
					failed = true;
				}
			}
		};

		load();

		return () => {
			cancelled = true;
		};
	});

	$effect(() => {
		const nextColor = color;

		if (current && recolor) {
			recolor(current, nextColor);
		}
	});
</script>

<div bind:this={container} class="relative isolate overflow-hidden {className}">
	<canvas bind:this={canvas} class="block h-full w-full"></canvas>

	{#if loading}
		<div class="absolute inset-0 flex items-center justify-center text-graphite">
			<Spinner size="lg" />
		</div>
	{/if}

	{#if failed}
		<div class="absolute inset-0 flex items-center justify-center px-6 text-center">
			<p class="text-small text-graphite">Модель не загрузилась. Обновите страницу.</p>
		</div>
	{/if}
</div>
