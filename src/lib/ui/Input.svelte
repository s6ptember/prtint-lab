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
		'h-11 w-full rounded-control bg-white px-3.5 text-sm text-ink-900 ring-1 ring-inset transition placeholder:text-ink-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-ink-400';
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
	class="{BASE} {invalid
		? 'ring-red-400 focus:ring-red-500'
		: 'ring-ink-200 focus:ring-accent-500'} {className}"
/>
