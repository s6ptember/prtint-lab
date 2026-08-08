<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		label: string;
		error?: string;
		hint?: string;
		for?: string;
		class?: string;
		children: Snippet;
	};

	let { label, error, hint, for: forId, class: className = '', children }: Props = $props();
</script>

<div class="flex flex-col gap-1.5 {className}">
	<label class="text-sm font-medium text-ink-700" for={forId}>{label}</label>
	{@render children()}
	{#if error}
		<p class="text-sm text-red-600">{error}</p>
	{:else if hint}
		<p class="text-sm text-ink-500">{hint}</p>
	{/if}
</div>
