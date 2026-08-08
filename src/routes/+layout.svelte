<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import type { Snippet } from 'svelte';

	type Props = { children: Snippet };

	let { children }: Props = $props();

	const NAV = [
		{ section: 'configurator', label: 'Загрузить модель' },
		{ section: 'catalog', label: 'Каталог' },
		{ section: 'how', label: 'Как это работает' }
	];

	const YEAR = new Date().getFullYear();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<div class="flex min-h-screen flex-col">
	<header class="sticky top-0 z-40 border-b border-ink-100 bg-ink-50/85 backdrop-blur">
		<div class="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 sm:px-6">
			<a href={resolve('/')} class="text-lg font-semibold tracking-tight text-ink-900">
				Print<span class="text-accent-500">Lab</span>
			</a>
			<nav class="ml-auto hidden items-center gap-5 md:flex">
				{#each NAV as item (item.section)}
					<a href="#{item.section}" class="text-sm text-ink-600 transition hover:text-ink-900">
						{item.label}
					</a>
				{/each}
			</nav>
		</div>
	</header>

	<main class="flex-1">
		{@render children()}
	</main>

	<footer class="border-t border-ink-100 bg-white">
		<div
			class="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-ink-500 sm:px-6 md:flex-row md:items-center md:justify-between"
		>
			<div>
				<p class="font-semibold text-ink-900">PrintLab</p>
				<p>3D-печать по вашей модели и готовые вещи из каталога</p>
			</div>
			<div class="flex flex-col gap-1 md:text-right">
				<a href="mailto:hello@printlab.example" class="transition hover:text-ink-900">
					hello@printlab.example
				</a>
				<a href="tel:+70000000000" class="transition hover:text-ink-900">+7 000 000-00-00</a>
				<p>© {YEAR}</p>
			</div>
		</div>
	</footer>
</div>
