<script lang="ts">
	type Props = {
		value?: number;
		min: number;
		max: number;
		step?: number;
		suffix?: string;
		id?: string;
		disabled?: boolean;
		class?: string;
	};

	let {
		value = $bindable(0),
		min,
		max,
		step = 1,
		suffix = '',
		id,
		disabled = false,
		class: className = ''
	}: Props = $props();
</script>

<div class="flex flex-col gap-2 {className}">
	<div class="flex items-baseline justify-between text-sm text-ink-500">
		<span>{min}{suffix}</span>
		<span class="text-base font-semibold text-ink-900">{value}{suffix}</span>
		<span>{max}{suffix}</span>
	</div>
	<input
		{id}
		type="range"
		{min}
		{max}
		{step}
		{disabled}
		bind:value
		class="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ink-200 accent-accent-500 disabled:cursor-not-allowed disabled:opacity-50"
	/>
</div>
