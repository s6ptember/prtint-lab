<script lang="ts">
	import { resolve } from '$app/paths';

	const SECTIONS = [
		{
			href: resolve('/admin/orders'),
			title: 'Заказы',
			description: 'Список заказов и статусы оплаты.'
		},
		{
			href: resolve('/admin/products'),
			title: 'Товары',
			description: 'Каталог, цены, GLB и постеры.'
		},
		{
			href: resolve('/admin/colors'),
			title: 'Цвета',
			description: 'Палитра для конфигуратора и каталога.'
		},
		{
			href: resolve('/admin/settings'),
			title: 'Настройки',
			description: 'Формула цены и hero-модель.'
		}
	];
</script>

<svelte:head><title>Админка — PrintLab</title></svelte:head>

<h1 class="text-h1">Админка</h1>

<div class="mt-8 grid gap-4 sm:grid-cols-2">
	{#each SECTIONS as section (section.href)}
		<a
			href={section.href}
			class="rounded-lg border border-line bg-paper p-6 transition-colors hover:border-ink"
		>
			<p class="text-[17px] font-medium text-ink">{section.title}</p>
			<p class="mt-1 text-small text-graphite">{section.description}</p>
		</a>
	{/each}
</div>
