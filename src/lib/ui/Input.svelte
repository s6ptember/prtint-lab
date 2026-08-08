<script lang="ts">
	type Props = {
		value?: string;
		type?: 'text' | 'email' | 'tel' | 'password' | 'search';
		placeholder?: string;
		invalid?: boolean;
		disabled?: boolean;
		name?: string;
		id?: string;
		autocomplete?: HTMLInputElement['autocomplete'];
		class?: string;
	};

	let {
		value = $bindable(''),
		type = 'text',
		placeholder = '',
		invalid = false,
		disabled = false,
		name,
		id,
		autocomplete,
		class: className = ''
	}: Props = $props();

	const BASE =
		'h-12 w-full rounded-lg border bg-paper px-4 text-[15px] text-ink transition-colors placeholder:text-mute focus:outline-none disabled:cursor-not-allowed disabled:bg-surface disabled:text-mute';
</script>

<input
	{type}
	{name}
	{id}
	{placeholder}
	{disabled}
	{autocomplete}
	{value}
	oninput={(event) => (value = event.currentTarget.value)}
	aria-invalid={invalid}
	class="{BASE} {invalid ? 'border-alert' : 'border-line focus:border-ink'} {className}"
/>
