<script lang="ts">
	type Option = { value: string; label: string };

	type Props = {
		value?: string;
		options: Option[];
		name?: string;
		id?: string;
		disabled?: boolean;
		class?: string;
	};

	let {
		value = $bindable(''),
		options,
		name,
		id,
		disabled = false,
		class: className = ''
	}: Props = $props();
</script>

<select
	{name}
	{id}
	{disabled}
	bind:value
	class="h-11 w-full rounded-control bg-white px-3 text-sm text-ink-900 ring-1 ring-ink-200 transition ring-inset focus:ring-2 focus:ring-accent-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-ink-100 {className}"
>
	{#each options as option (option.value)}
		<option value={option.value}>{option.label}</option>
	{/each}
</select>
