<script lang="ts">
	import type { Snippet } from 'svelte';

	type Tone = 'neutral' | 'success' | 'warning' | 'danger';

	type Props = {
		tone?: Tone;
		class?: string;
		children: Snippet;
	};

	let { tone = 'neutral', class: className = '', children }: Props = $props();

	const TONES: Record<Tone, string> = {
		neutral: 'bg-ink-100 text-ink-700',
		success: 'bg-emerald-100 text-emerald-800',
		warning: 'bg-amber-100 text-amber-800',
		danger: 'bg-red-100 text-red-700'
	};
</script>

<span
	class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium {TONES[
		tone
	]} {className}"
>
	{@render children()}
</span>
