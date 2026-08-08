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

<article class="flex flex-col overflow-hidden rounded-lg border border-line bg-paper">
	<button
		type="button"
		onclick={() => onpreview(product)}
		class="group relative flex h-44 w-full items-center justify-center overflow-hidden bg-surface plate"
		aria-label="Посмотреть {product.title} в 3D"
	>
		{#if product.posterUrl}
			<img
				src={product.posterUrl}
				alt={product.title}
				loading="lazy"
				class="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
			/>
		{:else}
			<svg
				class="h-20 w-20 text-ink/80"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1"
				aria-hidden="true"
			>
				<path d="m12 3 9 5-9 5-9-5z" />
				<path d="m3 13 9 5 9-5" />
				<path d="m3 17.5 9 5 9-5" />
			</svg>
		{/if}
		<span
			class="absolute right-3 bottom-3 rounded-full bg-ink px-3 py-1 font-mono text-[12px] text-paper"
		>
			3D
		</span>
	</button>

	<div class="flex flex-1 flex-col p-4">
		<h3 class="font-sans text-[17px] leading-tight font-semibold">{product.title}</h3>
		<p class="mt-1 line-clamp-2 mono-spec">{product.description}</p>

		<div class="mt-4 flex items-center justify-between gap-3 pt-2">
			<Price cents={product.priceCents} {currency} />
			<Button size="sm" variant="ghost" onclick={() => onpreview(product)}>Подробнее</Button>
		</div>
	</div>
</article>
