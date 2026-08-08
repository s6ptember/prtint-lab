<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		padding?: 'sm' | 'md';
		class?: string;
		children: Snippet;
	};

	let { padding = 'md', class: className = '', children }: Props = $props();

	const PADDINGS: Record<'sm' | 'md', string> = { sm: 'p-4', md: 'p-6' };
</script>

<div class="rounded-card bg-white shadow-card ring-1 ring-ink-100 {PADDINGS[padding]} {className}">
	{@render children()}
</div>
