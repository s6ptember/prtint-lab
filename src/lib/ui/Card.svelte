<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		padding?: 'sm' | 'md';
		class?: string;
		children: Snippet;
	};

	let { padding = 'md', class: className = '', children }: Props = $props();

	const PADDINGS: Record<'sm' | 'md', string> = { sm: 'p-5', md: 'p-6' };
</script>

<div class="rounded-lg border border-line bg-paper {PADDINGS[padding]} {className}">
	{@render children()}
</div>
