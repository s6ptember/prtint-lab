<script lang="ts">
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Modal from '$lib/ui/Modal.svelte';
	import Price from '$lib/ui/Price.svelte';
	import ProductCard from './ProductCard.svelte';
	import SectionHeading from './SectionHeading.svelte';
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

<section id="catalog" class="scroll-mt-20">
	<div class="wrap sec">
		<SectionHeading
			index="02"
			title="Готовые модели"
			description="Эти вещи уже подготовлены к печати: геометрия проверена, поддержки просчитаны. Цена фиксированная, цвет выбирается при заказе."
		/>

		<div class="mt-12">
			{#if products.length === 0}
				<EmptyState
					title="Каталог пока пуст"
					description="Готовые модели появятся здесь. Пока можно напечатать свой файл STL."
				/>
			{:else}
				<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{#each products as product (product.id)}
						<ProductCard {product} {currency} onpreview={open} />
					{/each}
				</div>
			{/if}
		</div>
	</div>
</section>

<Modal bind:open={modalOpen} title={preview?.title ?? 'Модель'}>
	{#if preview}
		<div class="flex flex-col gap-5">
			<div class="h-72 overflow-hidden rounded-lg border border-line bg-surface plate sm:h-96">
				<Viewer3D src={preview.glbUrl} kind="glb" autoRotate class="h-full w-full" />
			</div>
			<p class="text-[15px] text-graphite">{preview.description}</p>
			<div class="flex items-baseline justify-between border-t border-line pt-4">
				<span class="text-small text-graphite">Цена</span>
				<Price cents={preview.priceCents} {currency} size="lg" />
			</div>
		</div>
	{/if}
</Modal>
