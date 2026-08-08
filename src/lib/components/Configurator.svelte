<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { formatDimensions, formatMm } from '$lib/domain/format';
	import { scaledBbox } from '$lib/domain/pricing';
	import Alert from '$lib/ui/Alert.svelte';
	import Button from '$lib/ui/Button.svelte';
	import ColorSwatch from '$lib/ui/ColorSwatch.svelte';
	import Price from '$lib/ui/Price.svelte';
	import QuantityStepper from '$lib/ui/QuantityStepper.svelte';
	import RangeInput from '$lib/ui/RangeInput.svelte';
	import ModelDropzone from './ModelDropzone.svelte';
	import SectionHeading from './SectionHeading.svelte';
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
	let fileName = $state('');
	let pickedColorId: number | undefined = $state();
	let targetSizeMm = $state(0);
	let quantity = $state(1);
	let unitPriceCents = $state(0);
	let totalCents = $state(0);
	let pricePending = $state(false);
	let priceError = $state('');
	let adding = $state(false);
	let added = $state(false);
	let addError = $state('');

	let requestId = 0;

	const selectedColor = $derived(
		colors.find((color) => color.id === pickedColorId) ?? colors.at(0)
	);
	const dimensions = $derived(upload ? scaledBbox(upload.stats, targetSizeMm) : undefined);
	const volumeCm3 = $derived(upload ? upload.stats.volumeMm3 / 1000 : 0);

	function accept(file: File, result: UploadResult) {
		upload = result;
		source = file;
		fileName = file.name;
		targetSizeMm = result.suggestedSizeMm;
		quantity = 1;
		unitPriceCents = result.unitPriceCents;
		totalCents = result.unitPriceCents;
		priceError = '';
		added = false;
		addError = '';
	}

	function reset() {
		upload = undefined;
		source = undefined;
		fileName = '';
		priceError = '';
		added = false;
		addError = '';
	}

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
		if (!upload || !selectedColor) {
			return;
		}

		adding = true;
		addError = '';

		try {
			const response = await fetch('/api/cart/items', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					kind: 'custom',
					uploadId: upload.uploadId,
					colorId: selectedColor.id,
					targetSizeMm,
					quantity
				})
			});
			const payload: unknown = await response.json().catch(() => null);

			if (!response.ok) {
				addError = readMessage(payload, 'Не получилось добавить модель. Попробуйте ещё раз.');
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
				priceError = 'Цена не пересчиталась. Подвиньте слайдер ещё раз.';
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
				priceError = 'Сеть недоступна. Цена осталась прежней.';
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

<section id="configurator" class="scroll-mt-20 bg-bone">
	<div class="wrap sec">
		<SectionHeading
			index="01"
			title="Ваша модель"
			description="Загрузите файл STL. Мы считаем объём и габариты, показываем модель в браузере и называем цену до оплаты."
		/>

		<div class="mt-12">
			{#if !upload}
				<div class="grid gap-6 lg:grid-cols-2">
					<ModelDropzone maxBytes={maxUploadBytes} onuploaded={accept} />

					<div class="rounded-lg border border-line bg-paper p-6">
						<p class="mb-4 eyebrow">Что происходит дальше</p>
						<ol class="space-y-4 text-[15px]">
							<li class="flex gap-3">
								<span class="font-mono text-spec text-graphite">01</span>
								Считаем объём модели и её габариты в миллиметрах.
							</li>
							<li class="flex gap-3">
								<span class="font-mono text-spec text-graphite">02</span>
								Показываем модель в браузере — можно покрутить и проверить посадку.
							</li>
							<li class="flex gap-3">
								<span class="font-mono text-spec text-graphite">03</span>
								Цена пересчитывается при каждом изменении размера и количества.
							</li>
						</ol>
						<div class="mt-6 rounded-md border border-line bg-surface p-3">
							<p class="text-spec text-graphite">
								Принимаем STL, бинарный и текстовый. Единица измерения — миллиметр.
							</p>
						</div>
					</div>
				</div>
			{:else}
				<div class="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
					<div
						class="h-[40vh] min-h-64 overflow-hidden rounded-lg border border-line bg-surface plate lg:h-[32rem]"
					>
						{#if source}
							<Viewer3D
								src={source}
								kind="stl"
								color={selectedColor?.hex ?? '#8fd6c7'}
								class="h-full w-full"
							/>
						{/if}
					</div>

					<div class="flex flex-col gap-6">
						<div class="rounded-lg border border-line bg-paper p-6">
							<div class="flex items-start justify-between gap-4">
								<div class="flex items-center gap-3">
									<svg
										class="h-6 w-6 text-ink"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="1.5"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<path d="M12 2 3 7v10l9 5 9-5V7z" />
										<path d="m3 7 9 5 9-5M12 12v10" />
									</svg>
									<div>
										<p class="text-[15px] leading-tight font-medium">{fileName}</p>
										<p class="mono-spec">{upload.stats.triangles} треугольников</p>
									</div>
								</div>
								<button
									type="button"
									onclick={reset}
									class="text-spec text-graphite underline-offset-4 transition-colors hover:text-ink hover:underline"
								>
									Другой файл
								</button>
							</div>

							{#if dimensions}
								<div
									class="mt-4 border-t border-line pt-4 font-mono text-spec leading-[1.7] text-ink"
								>
									<p>Габариты: {formatDimensions(dimensions.x, dimensions.y, dimensions.z)}</p>
									<p>Объём: {volumeCm3.toFixed(1)} см³ при 100 %</p>
								</div>
							{/if}
						</div>

						<div class="rounded-lg border border-line bg-paper p-6">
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
							{#if selectedColor}
								<p class="mt-3 mono-spec">{selectedColor.name}</p>
							{/if}

							<div class="mt-6 border-t border-line pt-6">
								<div class="flex items-baseline justify-between gap-4">
									<p class="text-[15px] font-medium">Размер по большей стороне</p>
									<p class="font-mono text-[15px]">{formatMm(targetSizeMm)}</p>
								</div>
								<RangeInput
									class="mt-3"
									bind:value={targetSizeMm}
									min={pricing.minSizeMm}
									max={pricing.maxSizeMm}
									suffix=" мм"
								/>
							</div>

							<div class="mt-6 flex items-center justify-between gap-4 border-t border-line pt-6">
								<p class="text-[15px] font-medium">Количество</p>
								<QuantityStepper bind:value={quantity} min={1} max={MAX_QUANTITY} />
							</div>
						</div>

						<div class="rounded-lg bg-ink p-6 text-paper">
							<p class="eyebrow text-paper/50">Расчёт</p>
							<div class="mt-4 flex items-baseline justify-between">
								<span class="text-small text-paper/70">За штуку</span>
								<Price cents={unitPriceCents} {currency} size="sm" muted={pricePending} />
							</div>
							<div class="mt-5 flex items-baseline justify-between border-t border-paper/20 pt-5">
								<span class="text-[15px] text-paper/70">Итого</span>
								<Price cents={totalCents} {currency} size="lg" muted={pricePending} />
							</div>
							<p class="mt-3 text-spec text-paper/60">
								Печать начнём после оплаты — обычно в тот же день.
							</p>
						</div>

						<Button loading={adding} disabled={pricePending} onclick={addToCart} class="w-full">
							В корзину
						</Button>

						{#if priceError}
							<Alert tone="danger" title="Цена не обновилась">{priceError}</Alert>
						{/if}

						{#if added}
							<Alert tone="success" title="Добавлено в корзину" />
						{:else if addError}
							<Alert tone="danger" title="Не получилось">{addError}</Alert>
						{/if}
					</div>
				</div>
			{/if}
		</div>
	</div>
</section>
