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
		neutral: 'border-line bg-surface',
		success: 'border-ok/40 bg-ok/5',
		warning: 'border-warn/40 bg-warn/5',
		danger: 'border-alert/40 bg-alert/5'
	};

	const MARKS: Record<Tone, string> = {
		neutral: 'text-graphite',
		success: 'text-ok',
		warning: 'text-warn',
		danger: 'text-alert'
	};
</script>

<div role="status" class="flex items-start gap-3 rounded-lg border p-4 {TONES[tone]} {className}">
	<svg
		class="mt-0.5 h-5 w-5 shrink-0 {MARKS[tone]}"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.75"
		stroke-linecap="round"
		aria-hidden="true"
	>
		<circle cx="12" cy="12" r="9" />
		{#if tone === 'success'}
			<path d="m8 12 3 3 5-6" />
		{:else}
			<path d="M12 7v6M12 16.5v.5" />
		{/if}
	</svg>
	<div>
		<p class="text-[15px] font-medium text-ink">{title}</p>
		{#if children}
			<div class="mt-1 text-small text-graphite">{@render children()}</div>
		{/if}
	</div>
</div>
