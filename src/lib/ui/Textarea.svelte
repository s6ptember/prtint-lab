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
	class="w-full rounded-lg border border-line bg-paper px-4 py-3 text-[15px] text-ink transition-colors placeholder:text-mute focus:border-ink focus:outline-none {className}"
></textarea>
