<script lang="ts">
	import { formatDimensions, formatMm } from '$lib/domain/format';
	import { scaledBbox } from '$lib/domain/pricing';
	import Alert from '$lib/ui/Alert.svelte';
	import Card from '$lib/ui/Card.svelte';
	import ColorSwatch from '$lib/ui/ColorSwatch.svelte';
	import Price from '$lib/ui/Price.svelte';
	import QuantityStepper from '$lib/ui/QuantityStepper.svelte';
	import RangeInput from '$lib/ui/RangeInput.svelte';
	import ModelDropzone from './ModelDropzone.svelte';
	import Viewer3D from './Viewer3D.svelte';
	import type { ColorView, PricingSettings, UploadResult } from '$lib/types';

	type Props = {
		colors: ColorView[];
		currency: string;
		pricing: PricingSettings;
		maxUploadBytes: number;
	};

	let { colors, currency, pricing, maxUploadBytes }: Props = $props();

	const PRICE_DEBOUNCE_MS = 250;
	const MAX_QUANTITY = 20;

	let upload: UploadResult | undefined = $state();
	let source: Blob | undefined = $state();
	let pickedColorId: number | undefined = $state();
	let targetSizeMm = $state(0);
	let quantity = $state(1);
	let unitPriceCents = $state(0);
	let totalCents = $state(0);
	let pricePending = $state(false);
	let priceError = $state('');

	let requestId = 0;

	const selectedColor = $derived(
		colors.find((color) => color.id === pickedColorId) ?? colors.at(0)
	);
	const dimensions = $derived(upload ? scaledBbox(upload.stats, targetSizeMm) : undefined);

	function accept(file: File, result: UploadResult) {
		upload = result;
		source = file;
		targetSizeMm = result.suggestedSizeMm;
		quantity = 1;
		unitPriceCents = result.unitPriceCents;
		totalCents = result.unitPriceCents;
		priceError = '';
	}

	async function requestPrice(uploadId: string, sizeMm: number, count: number) {
		requestId += 1;
		const ticket = requestId;

		try {
			const response = await fetch('/api/price', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ uploadId, targetSizeMm: sizeMm, quantity: count })
			});
			const payload: unknown = await response.json().catch(() => null);

			if (ticket !== requestId) {
				return;
			}

			if (!response.ok || typeof payload !== 'object' || payload === null) {
				priceError = 'Не удалось пересчитать цену. Попробуйте изменить размер ещё раз.';
				return;
			}

			const { unitPriceCents: unit, totalCents: total } = payload as Record<string, unknown>;

			if (typeof unit !== 'number' || typeof total !== 'number') {
				priceError = 'Сервер вернул неожиданный ответ. Обновите страницу.';
				return;
			}

			unitPriceCents = unit;
			totalCents = total;
			priceError = '';
		} catch {
			if (ticket === requestId) {
				priceError = 'Сеть недоступна. Цена не обновилась.';
			}
		} finally {
			if (ticket === requestId) {
				pricePending = false;
			}
		}
	}

	$effect(() => {
		const current = upload;
		const sizeMm = targetSizeMm;
		const count = quantity;

		if (!current) {
			return;
		}

		pricePending = true;
		const timer = setTimeout(
			() => requestPrice(current.uploadId, sizeMm, count),
			PRICE_DEBOUNCE_MS
		);

		return () => clearTimeout(timer);
	});
</script>

<section id="configurator" class="scroll-mt-20 border-t border-ink-100 bg-white">
	<div class="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
		<div class="mb-8 flex flex-col gap-2">
			<h2 class="text-3xl font-semibold tracking-tight text-ink-900">Ваша модель</h2>
			<p class="max-w-xl text-ink-600">
				Загрузите файл STL. Мы посчитаем объём, покажем модель и назовём цену до оплаты.
			</p>
		</div>

		{#if !upload}
			<ModelDropzone maxBytes={maxUploadBytes} onuploaded={accept} />
		{:else}
			<div class="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
				<div class="h-[40vh] min-h-64 overflow-hidden rounded-sheet bg-ink-100 lg:h-[32rem]">
					{#if source}
						<Viewer3D
							src={source}
							kind="stl"
							color={selectedColor?.hex ?? '#8a8a99'}
							class="h-full w-full"
						/>
					{/if}
				</div>

				<Card class="flex flex-col gap-6">
					<div class="flex flex-col gap-1">
						<p class="text-sm text-ink-500">Треугольников: {upload.stats.triangles}</p>
						{#if dimensions}
							<p class="text-sm text-ink-500">
								Габариты после масштабирования: {formatDimensions(
									dimensions.x,
									dimensions.y,
									dimensions.z
								)}
							</p>
						{/if}
					</div>

					<div class="flex flex-col gap-3">
						<p class="text-sm font-medium text-ink-700">Цвет</p>
						<div class="flex flex-wrap gap-3">
							{#each colors as color (color.id)}
								<ColorSwatch
									{color}
									selected={color.id === selectedColor?.id}
									onselect={(picked) => (pickedColorId = picked.id)}
								/>
							{/each}
						</div>
						{#if selectedColor}
							<p class="text-sm text-ink-500">{selectedColor.name}</p>
						{/if}
					</div>

					<div class="flex flex-col gap-2">
						<p class="text-sm font-medium text-ink-700">
							Размер по большей стороне: {formatMm(targetSizeMm)}
						</p>
						<RangeInput
							bind:value={targetSizeMm}
							min={pricing.minSizeMm}
							max={pricing.maxSizeMm}
							suffix=" мм"
						/>
					</div>

					<div class="flex items-center justify-between gap-4">
						<p class="text-sm font-medium text-ink-700">Количество</p>
						<QuantityStepper bind:value={quantity} min={1} max={MAX_QUANTITY} />
					</div>

					<div class="flex flex-col gap-1 border-t border-ink-100 pt-4">
						<p class="text-sm text-ink-500">За штуку</p>
						<Price cents={unitPriceCents} {currency} muted={pricePending} />
						<p class="mt-2 text-sm text-ink-500">Итого</p>
						<Price cents={totalCents} {currency} size="lg" muted={pricePending} />
					</div>

					{#if priceError}
						<Alert tone="danger" title="Цена не обновилась">{priceError}</Alert>
					{/if}
				</Card>
			</div>
		{/if}
	</div>
</section>
