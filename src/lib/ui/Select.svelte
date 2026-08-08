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
	class="h-12 w-full rounded-lg border border-line bg-paper px-4 text-[15px] text-ink transition-colors focus:border-ink focus:outline-none disabled:cursor-not-allowed disabled:bg-surface disabled:text-mute {className}"
>
	{#each options as option (option.value)}
		<option value={option.value}>{option.label}</option>
	{/each}
</select>
