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

<div class="rounded-lg border border-line bg-paper p-6 {className}">
	<div class="flex h-32 items-center justify-center rounded-md bg-surface plate">
		<svg
			class="h-10 w-10 text-graphite"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.25"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M12 2 3 7v10l9 5 9-5V7z" />
			<path d="m3 7 9 5 9-5M12 12v10" />
		</svg>
	</div>
	<p class="mt-4 text-[15px] font-medium text-ink">{title}</p>
	{#if description}
		<p class="mt-1 max-w-md text-small text-graphite">{description}</p>
	{/if}
	{#if action}
		<div class="mt-4">{@render action()}</div>
	{/if}
</div>
