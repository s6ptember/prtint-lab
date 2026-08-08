<script lang="ts">
	import { resolve } from '$app/paths';
	import Button from '$lib/ui/Button.svelte';
	import type { Snippet } from 'svelte';
	import type { LayoutData } from './$types';

	type Props = { data: LayoutData; children: Snippet };

	let { data, children }: Props = $props();

	const NAV = [
		{ href: resolve('/admin/products'), label: 'Товары' },
		{ href: resolve('/admin/colors'), label: 'Цвета' },
		{ href: resolve('/admin/orders'), label: 'Заказы' },
		{ href: resolve('/admin/settings'), label: 'Настройки' }
	];
</script>

{#if data.admin}
	<div class="wrap flex min-h-screen flex-col gap-8 py-10 md:flex-row md:gap-10">
		<aside class="shrink-0 md:w-48">
			<a href={resolve('/admin')} class="font-sans text-[17px] font-bold">Админка</a>
			<nav class="mt-6 flex gap-1 md:flex-col">
				{#each NAV as item (item.href)}
					<a
						href={item.href}
						class="rounded-md px-3 py-2 text-[15px] text-ink transition-colors hover:bg-surface"
					>
						{item.label}
					</a>
				{/each}
			</nav>
			<form method="POST" action="/admin/logout" class="mt-6">
				<Button type="submit" variant="ghost" size="sm">Выйти</Button>
			</form>
		</aside>
		<div class="min-w-0 flex-1">
			{@render children()}
		</div>
	</div>
{:else}
	{@render children()}
{/if}
