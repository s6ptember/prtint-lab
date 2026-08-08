<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title: string;
		description?: string;
		class?: string;
		action?: Snippet;
	};

	let { title, description, class: className = '', action }: Props = $props();
</script>

<div
	class="flex flex-col items-center gap-3 rounded-card border border-dashed border-ink-200 bg-white px-6 py-12 text-center {className}"
>
	<p class="text-base font-semibold text-ink-900">{title}</p>
	{#if description}
		<p class="max-w-md text-sm text-ink-500">{description}</p>
	{/if}
	{#if action}
		<div class="mt-2">{@render action()}</div>
	{/if}
</div>
