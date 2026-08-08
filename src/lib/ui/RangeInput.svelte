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

<div class="flex flex-col gap-3 {className}">
	<div class="flex items-baseline justify-between">
		<span class="mono-spec">{min}{suffix}</span>
		<span class="font-mono text-[15px] font-medium text-ink">{value}{suffix}</span>
		<span class="mono-spec">{max}{suffix}</span>
	</div>
	<input
		{id}
		type="range"
		{min}
		{max}
		{step}
		{disabled}
		bind:value
		class="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-ink disabled:cursor-not-allowed disabled:opacity-50"
	/>
</div>
