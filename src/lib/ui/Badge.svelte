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
		neutral: 'bg-surface text-graphite',
		success: 'bg-mint text-ink',
		warning: 'bg-warn/15 text-warn',
		danger: 'bg-alert/10 text-alert'
	};

	const DOTS: Record<Tone, string> = {
		neutral: 'bg-graphite',
		success: 'bg-ink',
		warning: 'bg-warn',
		danger: 'bg-alert'
	};
</script>

<span
	class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium {TONES[
		tone
	]} {className}"
>
	<span class="h-1.5 w-1.5 rounded-full {DOTS[tone]}"></span>
	{@render children()}
</span>
