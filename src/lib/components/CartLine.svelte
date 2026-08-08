<script lang="ts">
	import { formatMm } from '$lib/domain/format';
	import Price from '$lib/ui/Price.svelte';
	import QuantityStepper from '$lib/ui/QuantityStepper.svelte';
	import type { CartLineView } from '$lib/types';

	type Props = {
		line: CartLineView;
		currency: string;
		disabled?: boolean;
		onQuantityChange: (id: number, quantity: number) => void;
		onRemove: (id: number) => void;
	};

	let { line, currency, disabled = false, onQuantityChange, onRemove }: Props = $props();
</script>

<div class="flex gap-4 border-b border-line py-6 last:border-0">
	<div class="h-24 w-24 shrink-0 overflow-hidden rounded-md border border-line bg-surface plate">
		{#if line.previewUrl}
			<img src={line.previewUrl} alt={line.title} class="h-full w-full object-cover" />
		{:else}
			<div class="flex h-full w-full items-center justify-center">
				<svg
					class="h-8 w-8 text-ink/60"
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
			</div>
		{/if}
	</div>

	<div class="flex flex-1 flex-col gap-3">
		<div class="flex items-start justify-between gap-4">
			<div>
				<p class="text-[15px] font-medium text-ink">{line.title}</p>
				<p class="mono-spec">
					{line.color.name}{#if line.targetSizeMm !== null}
						· {formatMm(line.targetSizeMm)}{/if}
				</p>
			</div>
			<button
				type="button"
				onclick={() => onRemove(line.id)}
				{disabled}
				aria-label="Удалить «{line.title}» из корзины"
				class="text-spec text-graphite underline-offset-4 transition-colors hover:text-alert hover:underline disabled:cursor-not-allowed disabled:opacity-50"
			>
				Удалить
			</button>
		</div>

		<div class="mt-auto flex items-end justify-between gap-4">
			<QuantityStepper
				bind:value={() => line.quantity, (next) => onQuantityChange(line.id, next)}
				min={1}
				max={20}
				{disabled}
			/>
			<Price cents={line.totalCents} {currency} />
		</div>
	</div>
</div>
