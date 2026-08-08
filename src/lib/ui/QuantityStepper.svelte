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
		'flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:text-mute disabled:hover:bg-transparent';

	function shift(delta: number) {
		value = Math.min(max, Math.max(min, value + delta));
	}
</script>

<div class="inline-flex items-center rounded-full border border-line p-1 {className}">
	<button
		type="button"
		class={STEP_BUTTON}
		aria-label="Уменьшить количество"
		disabled={disabled || value <= min}
		onclick={() => shift(-1)}
	>
		<svg
			class="h-4 w-4"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			aria-hidden="true"
		>
			<path d="M5 12h14" />
		</svg>
	</button>
	<span class="w-9 text-center font-mono text-[15px] text-ink">{value}</span>
	<button
		type="button"
		class={STEP_BUTTON}
		aria-label="Увеличить количество"
		disabled={disabled || value >= max}
		onclick={() => shift(1)}
	>
		<svg
			class="h-4 w-4"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			aria-hidden="true"
		>
			<path d="M12 5v14M5 12h14" />
		</svg>
	</button>
</div>
