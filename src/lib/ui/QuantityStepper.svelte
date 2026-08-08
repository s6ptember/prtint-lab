<script lang="ts">
	type Props = {
		value?: number;
		min?: number;
		max?: number;
		disabled?: boolean;
		class?: string;
	};

	let {
		value = $bindable(1),
		min = 1,
		max = 20,
		disabled = false,
		class: className = ''
	}: Props = $props();

	const STEP_BUTTON =
		'flex size-9 items-center justify-center rounded-control text-lg leading-none text-ink-700 transition hover:bg-ink-100 disabled:cursor-not-allowed disabled:opacity-40';

	function shift(delta: number) {
		value = Math.min(max, Math.max(min, value + delta));
	}
</script>

<div
	class="inline-flex items-center gap-1 rounded-control bg-white p-1 ring-1 ring-ink-200 ring-inset {className}"
>
	<button
		type="button"
		class={STEP_BUTTON}
		aria-label="Уменьшить количество"
		disabled={disabled || value <= min}
		onclick={() => shift(-1)}
	>
		−
	</button>
	<span class="w-8 text-center text-sm font-semibold tabular-nums">{value}</span>
	<button
		type="button"
		class={STEP_BUTTON}
		aria-label="Увеличить количество"
		disabled={disabled || value >= max}
		onclick={() => shift(1)}
	>
		+
	</button>
</div>
