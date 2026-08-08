<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Button from '$lib/ui/Button.svelte';
	import Viewer3D from './Viewer3D.svelte';

	type Props = { glbUrl: string };

	let { glbUrl }: Props = $props();

	const POINTS = [
		{ title: 'Материалы', text: 'PLA и PETG, шесть цветов на выбор' },
		{ title: 'Сроки', text: 'От двух дней на печать и упаковку' },
		{ title: 'Точность', text: 'Слой 0,12 мм, стенки без ступенек' }
	];

	let holder: HTMLDivElement | undefined = $state();
	let visible = $state(false);

	onMount(() => {
		if (!holder) {
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					visible = true;
					observer.disconnect();
				}
			},
			{ rootMargin: '200px' }
		);

		observer.observe(holder);

		return () => observer.disconnect();
	});
</script>

<section class="mx-auto w-full max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-20">
	<div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
		<div class="flex flex-col gap-6">
			<h1 class="text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
				Напечатаем вашу 3D-модель
			</h1>
			<p class="max-w-lg text-lg text-ink-600">
				Загрузите файл STL, выберите цвет и размер. Мы посчитаем цену сразу и отправим готовую вещь
				почтой.
			</p>

			<dl class="grid gap-4 sm:grid-cols-3">
				{#each POINTS as point (point.title)}
					<div class="flex flex-col gap-1">
						<dt class="text-sm font-semibold text-ink-900">{point.title}</dt>
						<dd class="text-sm text-ink-500">{point.text}</dd>
					</div>
				{/each}
			</dl>

			<div class="flex flex-wrap gap-3">
				<Button size="lg" href={resolve('/#configurator')}>Загрузить модель</Button>
				<Button size="lg" variant="ghost" href={resolve('/#catalog')}>Смотреть каталог</Button>
			</div>
		</div>

		<div
			bind:this={holder}
			class="order-first h-[40vh] min-h-64 overflow-hidden rounded-sheet bg-ink-100 lg:order-none lg:h-[30rem]"
		>
			{#if visible}
				<Viewer3D src={glbUrl} kind="glb" autoRotate class="h-full w-full" />
			{/if}
		</div>
	</div>
</section>
