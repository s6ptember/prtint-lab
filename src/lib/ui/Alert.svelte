<script lang="ts">
	import type { Snippet } from 'svelte';

	type Tone = 'neutral' | 'success' | 'warning' | 'danger';

	type Props = {
		tone?: Tone;
		title: string;
		class?: string;
		children?: Snippet;
	};

	let { tone = 'neutral', title, class: className = '', children }: Props = $props();

	const TONES: Record<Tone, string> = {
		neutral: 'bg-ink-100 text-ink-800 ring-ink-200',
		success: 'bg-emerald-50 text-emerald-900 ring-emerald-200',
		warning: 'bg-amber-50 text-amber-900 ring-amber-200',
		danger: 'bg-red-50 text-red-900 ring-red-200'
	};
</script>

<div
	role="status"
	class="rounded-card px-4 py-3 text-sm ring-1 ring-inset {TONES[tone]} {className}"
>
	<p class="font-semibold">{title}</p>
	{#if children}
		<div class="mt-1 opacity-90">{@render children()}</div>
	{/if}
</div>
