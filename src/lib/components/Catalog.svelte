<script lang="ts">
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Modal from '$lib/ui/Modal.svelte';
	import Price from '$lib/ui/Price.svelte';
	import ProductCard from './ProductCard.svelte';
	import Viewer3D from './Viewer3D.svelte';
	import type { ProductView } from '$lib/types';

	type Props = {
		products: ProductView[];
		currency: string;
	};

	let { products, currency }: Props = $props();

	let preview: ProductView | undefined = $state();
	let modalOpen = $state(false);

	function open(product: ProductView) {
		preview = product;
		modalOpen = true;
	}

	$effect(() => {
		if (!modalOpen) {
			preview = undefined;
		}
	});
</script>

<section id="catalog" class="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
	<div class="mb-8 flex flex-col gap-2">
		<h2 class="text-3xl font-semibold tracking-tight text-ink-900">Готовые модели</h2>
		<p class="max-w-xl text-ink-600">
			Мы уже подготовили эти вещи к печати. Цена фиксированная, цвет выбирается при заказе.
		</p>
	</div>

	{#if products.length === 0}
		<EmptyState
			title="Каталог пока пуст"
			description="Готовые модели появятся здесь. Пока можно напечатать свой файл STL."
		/>
	{:else}
		<div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
			{#each products as product (product.id)}
				<ProductCard {product} {currency} onpreview={open} />
			{/each}
		</div>
	{/if}
</section>

<Modal bind:open={modalOpen} title={preview?.title ?? 'Модель'}>
	{#if preview}
		<div class="flex flex-col gap-4">
			<div class="h-72 overflow-hidden rounded-card bg-ink-100 sm:h-96">
				<Viewer3D src={preview.glbUrl} kind="glb" autoRotate class="h-full w-full" />
			</div>
			<p class="text-sm text-ink-600">{preview.description}</p>
			<Price cents={preview.priceCents} {currency} size="lg" />
		</div>
	{/if}
</Modal>
