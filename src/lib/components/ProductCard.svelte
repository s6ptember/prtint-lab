<script lang="ts">
	import Button from '$lib/ui/Button.svelte';
	import Price from '$lib/ui/Price.svelte';
	import type { ProductView } from '$lib/types';

	type Props = {
		product: ProductView;
		currency: string;
		onpreview: (product: ProductView) => void;
	};

	let { product, currency, onpreview }: Props = $props();
</script>

<article
	class="flex flex-col overflow-hidden rounded-card bg-white shadow-card ring-1 ring-ink-100"
>
	<button
		type="button"
		onclick={() => onpreview(product)}
		class="group relative block aspect-4/3 w-full overflow-hidden bg-ink-100"
		aria-label="Посмотреть {product.title} в 3D"
	>
		{#if product.posterUrl}
			<img
				src={product.posterUrl}
				alt={product.title}
				loading="lazy"
				class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
			/>
		{/if}
		<span
			class="absolute right-3 bottom-3 rounded-full bg-ink-950/70 px-3 py-1 text-xs font-medium text-white"
		>
			Открыть в 3D
		</span>
	</button>

	<div class="flex flex-1 flex-col gap-3 p-5">
		<div class="flex flex-col gap-1">
			<h3 class="text-base font-semibold text-ink-900">{product.title}</h3>
			<p class="line-clamp-2 text-sm text-ink-500">{product.description}</p>
		</div>

		<div class="mt-auto flex items-center justify-between gap-3 pt-2">
			<Price cents={product.priceCents} {currency} />
			<Button size="sm" variant="ghost" onclick={() => onpreview(product)}>Подробнее</Button>
		</div>
	</div>
</article>
