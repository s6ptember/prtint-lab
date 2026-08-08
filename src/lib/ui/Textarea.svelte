<script lang="ts">
	type Props = {
		value?: string;
		rows?: number;
		placeholder?: string;
		name?: string;
		id?: string;
		class?: string;
	};

	let {
		value = $bindable(''),
		rows = 4,
		placeholder = '',
		name,
		id,
		class: className = ''
	}: Props = $props();
</script>

<textarea
	{rows}
	{name}
	{id}
	{placeholder}
	bind:value
	class="w-full rounded-control bg-white px-3.5 py-2.5 text-sm text-ink-900 ring-1 ring-ink-200 transition ring-inset placeholder:text-ink-400 focus:ring-2 focus:ring-accent-500 focus:outline-none {className}"
></textarea>
