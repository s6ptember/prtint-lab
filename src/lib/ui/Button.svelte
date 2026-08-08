<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ResolvedPathname } from '$app/types';
	import Spinner from './Spinner.svelte';

	type Variant = 'primary' | 'ghost' | 'danger';
	type Size = 'sm' | 'md' | 'lg';

	type Props = {
		variant?: Variant;
		size?: Size;
		loading?: boolean;
		disabled?: boolean;
		type?: 'button' | 'submit' | 'reset';
		href?: ResolvedPathname;
		class?: string;
		onclick?: (event: MouseEvent) => void;
		children: Snippet;
	};

	let {
		variant = 'primary',
		size = 'md',
		loading = false,
		disabled = false,
		type = 'button',
		href,
		class: className = '',
		onclick,
		children
	}: Props = $props();

	const BASE =
		'inline-flex items-center justify-center gap-2 rounded-control font-medium transition select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50';

	const VARIANTS: Record<Variant, string> = {
		primary: 'bg-accent-500 text-white shadow-card hover:bg-accent-600 active:bg-accent-700',
		ghost: 'bg-transparent text-ink-700 ring-1 ring-ink-200 ring-inset hover:bg-ink-100',
		danger: 'bg-red-600 text-white shadow-card hover:bg-red-700 active:bg-red-800'
	};

	const SIZES: Record<Size, string> = {
		sm: 'h-9 px-3 text-sm',
		md: 'h-11 px-5 text-sm',
		lg: 'h-13 px-7 text-base'
	};

	const classes = $derived(`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`);
	const blocked = $derived(disabled || loading);
</script>

{#if href}
	<a
		{href}
		class={classes}
		aria-disabled={blocked}
		tabindex={blocked ? -1 : 0}
		onclick={(event) => {
			if (blocked) {
				event.preventDefault();
				return;
			}
			onclick?.(event);
		}}
	>
		{#if loading}
			<Spinner size="sm" />
		{/if}
		{@render children()}
	</a>
{:else}
	<button {type} class={classes} disabled={blocked} {onclick}>
		{#if loading}
			<Spinner size="sm" />
		{/if}
		{@render children()}
	</button>
{/if}
