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

<div class="flex flex-col gap-2 {className}">
	<label class="text-small font-medium text-ink" for={forId}>{label}</label>
	{@render children()}
	{#if error}
		<p class="text-spec text-alert">{error}</p>
	{:else if hint}
		<p class="text-spec text-graphite">{hint}</p>
	{/if}
</div>
