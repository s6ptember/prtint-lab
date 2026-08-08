<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import type { Snippet } from 'svelte';

	type Props = { children: Snippet };

	let { children }: Props = $props();

	const NAV = [
		{ section: 'configurator', label: 'Своя модель' },
		{ section: 'catalog', label: 'Каталог' },
		{ section: 'how', label: 'Как это работает' }
	];

	const YEAR = new Date().getFullYear();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<div class="flex min-h-screen flex-col">
	<header class="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
		<div class="wrap flex h-16 items-center gap-6">
			<a
				href={resolve('/')}
				class="shrink-0 font-sans text-xl leading-none font-bold tracking-[-0.02em]"
			>
				PrintLab<sup class="align-super text-[0.5em]">®</sup>
			</a>
			<nav class="ml-auto hidden items-center gap-5 md:flex">
				{#each NAV as item (item.section)}
					<a
						href="#{item.section}"
						class="text-[15px] text-ink transition-colors hover:text-graphite"
					>
						{item.label}
					</a>
				{/each}
			</nav>
		</div>
	</header>

	<main class="flex-1">
		{@render children()}
	</main>

	<footer class="bg-ink text-paper">
		<div class="wrap pb-12">
			<div class="pt-12 text-mint/35"><div class="h-10 w-full layers"></div></div>
			<div
				class="mt-10 flex flex-wrap items-end justify-between gap-8 border-t border-paper/20 pt-8"
			>
				<div>
					<p class="font-sans text-5xl leading-none font-bold tracking-[-0.03em] md:text-7xl">
						PrintLab<sup class="align-super text-[0.22em] tracking-normal">®</sup>
					</p>
					<p class="mt-4 font-display text-xl text-paper/70">Загрузите модель — получите деталь.</p>
				</div>
				<div class="font-mono text-spec text-paper/60">
					<a href="mailto:hello@printlab.example" class="block transition-colors hover:text-mint">
						hello@printlab.example
					</a>
					<a href="tel:+70000000000" class="block transition-colors hover:text-mint">
						+7 000 000-00-00
					</a>
					<p>Батуми, Грузия</p>
					<p>© {YEAR}</p>
				</div>
			</div>
		</div>
	</footer>
</div>
