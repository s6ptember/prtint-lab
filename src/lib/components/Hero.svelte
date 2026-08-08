<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Button from '$lib/ui/Button.svelte';
	import Viewer3D from './Viewer3D.svelte';

	type Props = { glbUrl: string };

	let { glbUrl }: Props = $props();

	const POINTS = [
		{ title: 'Материалы', value: 'PLA · PETG', note: 'Шесть цветов на выбор' },
		{ title: 'Слой', value: '0.12 — 0.28 мм', note: 'Стенки без ступенек' },
		{ title: 'Срок', value: 'От 2 дней', note: 'Печать и упаковка' }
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

<section class="wrap pt-12 pb-16 md:pt-20 md:pb-24">
	<div class="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
		<div>
			<p class="eyebrow">Онлайн-печать по вашей модели</p>

			<h1 class="mt-5 text-[13vw] leading-[0.9] md:text-[64px] lg:text-[72px]">
				Загрузите модель —<br />получите деталь
			</h1>

			<p class="mt-6 max-w-lg text-body text-graphite">
				Файл STL, конфигуратор, расчёт по объёму и габаритам, оплата картой. Цену видно до оплаты и
				она пересчитывается при каждом изменении.
			</p>

			<dl
				class="mt-10 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3"
			>
				{#each POINTS as point (point.title)}
					<div class="bg-paper p-4">
						<dt class="eyebrow">{point.title}</dt>
						<dd class="mt-2 font-mono text-[15px] text-ink">{point.value}</dd>
						<dd class="mt-1 text-small text-graphite">{point.note}</dd>
					</div>
				{/each}
			</dl>

			<div class="mt-8 flex flex-wrap gap-3">
				<Button size="lg" href={resolve('/#configurator')}>Загрузить STL</Button>
				<Button size="lg" variant="ghost" href={resolve('/#catalog')}>Готовые модели</Button>
			</div>
		</div>

		<div
			bind:this={holder}
			class="order-first h-[40vh] min-h-64 overflow-hidden rounded-lg border border-line bg-surface plate lg:order-none lg:h-[30rem]"
		>
			{#if visible}
				<Viewer3D src={glbUrl} kind="glb" autoRotate class="h-full w-full" />
			{/if}
		</div>
	</div>
</section>
