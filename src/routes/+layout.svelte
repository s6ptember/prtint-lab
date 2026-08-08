<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import type { Snippet } from 'svelte';
	import type { LayoutData } from './$types';

	type Props = { data: LayoutData; children: Snippet };

	let { children, data }: Props = $props();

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
			<div class="ml-auto flex items-center gap-5">
				<nav class="hidden items-center gap-5 md:flex">
					{#each NAV as item (item.section)}
						<a
							href="#{item.section}"
							class="text-[15px] text-ink transition-colors hover:text-graphite"
						>
							{item.label}
						</a>
					{/each}
				</nav>
				<a
					href={resolve('/cart')}
					aria-label="Корзина, товаров: {data.cartItemsCount}"
					class="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface"
				>
					<svg
						class="h-5 w-5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.8h8.2a2 2 0 0 0 2-1.6L21 8H6" />
						<circle cx="9" cy="20" r="1.4" />
						<circle cx="17" cy="20" r="1.4" />
					</svg>
					{#if data.cartItemsCount > 0}
						<span
							class="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 font-mono text-[11px] text-paper"
						>
							{data.cartItemsCount}
						</span>
					{/if}
				</a>
			</div>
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
