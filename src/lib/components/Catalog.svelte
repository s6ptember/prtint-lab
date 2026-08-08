<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import Alert from '$lib/ui/Alert.svelte';
	import Button from '$lib/ui/Button.svelte';
	import ColorSwatch from '$lib/ui/ColorSwatch.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Modal from '$lib/ui/Modal.svelte';
	import Price from '$lib/ui/Price.svelte';
	import QuantityStepper from '$lib/ui/QuantityStepper.svelte';
	import ProductCard from './ProductCard.svelte';
	import SectionHeading from './SectionHeading.svelte';
	import Viewer3D from './Viewer3D.svelte';
	import type { ColorView, ProductView } from '$lib/types';

	type Props = {
		products: ProductView[];
		currency: string;
		colors: ColorView[];
	};

	let { products, currency, colors }: Props = $props();

	let preview: ProductView | undefined = $state();
	let modalOpen = $state(false);
	let pickedColorId: number | undefined = $state();
	let quantity = $state(1);
	let adding = $state(false);
	let added = $state(false);
	let addError = $state('');

	const selectedColor = $derived(
		colors.find((color) => color.id === pickedColorId) ?? colors.at(0)
	);

	function open(product: ProductView) {
		preview = product;
		modalOpen = true;
		quantity = 1;
		added = false;
		addError = '';
	}

	$effect(() => {
		if (!modalOpen) {
			preview = undefined;
		}
	});

	function readMessage(payload: unknown, fallback: string): string {
		if (typeof payload === 'object' && payload !== null && 'message' in payload) {
			const { message } = payload as { message: unknown };

			if (typeof message === 'string' && message.length > 0) {
				return message;
			}
		}

		return fallback;
	}

	async function addToCart() {
		if (!preview || !selectedColor) {
			return;
		}

		adding = true;
		addError = '';

		try {
			const response = await fetch('/api/cart/items', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					kind: 'product',
					productId: preview.id,
					colorId: selectedColor.id,
					quantity
				})
			});
			const payload: unknown = await response.json().catch(() => null);

			if (!response.ok) {
				addError = readMessage(payload, 'Не получилось добавить товар. Попробуйте ещё раз.');
				return;
			}

			added = true;
			await invalidateAll();
		} catch {
			addError = 'Сеть недоступна. Попробуйте ещё раз.';
		} finally {
			adding = false;
		}
	}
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

			{#if colors.length > 0}
				<div class="border-t border-line pt-4">
					<p class="text-[15px] font-medium">Цвет</p>
					<div class="mt-3 flex flex-wrap gap-2">
						{#each colors as color (color.id)}
							<ColorSwatch
								{color}
								selected={color.id === selectedColor?.id}
								onselect={(picked) => (pickedColorId = picked.id)}
							/>
						{/each}
					</div>
				</div>
			{/if}

			<div class="flex items-center justify-between gap-4 border-t border-line pt-4">
				<p class="text-[15px] font-medium">Количество</p>
				<QuantityStepper bind:value={quantity} min={1} max={20} />
			</div>

			<div class="flex items-baseline justify-between border-t border-line pt-4">
				<span class="text-small text-graphite">Итого</span>
				<Price cents={preview.priceCents * quantity} {currency} size="lg" />
			</div>

			{#if added}
				<Alert tone="success" title="Добавлено в корзину" />
			{:else if addError}
				<Alert tone="danger" title="Не получилось">{addError}</Alert>
			{/if}

			<Button loading={adding} disabled={!selectedColor} onclick={addToCart} class="w-full">
				В корзину
			</Button>
		</div>
	{/if}
</Modal>
