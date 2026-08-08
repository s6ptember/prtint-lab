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
		'inline-flex shrink-0 items-center justify-center gap-2 rounded-full leading-none font-medium transition-colors select-none disabled:cursor-not-allowed disabled:border disabled:border-line disabled:bg-surface disabled:text-mute aria-disabled:cursor-not-allowed aria-disabled:border aria-disabled:border-line aria-disabled:bg-surface aria-disabled:text-mute';

	const VARIANTS: Record<Variant, string> = {
		primary: 'bg-ink text-paper hover:bg-ink-soft active:bg-black',
		ghost: 'border border-line bg-transparent text-ink hover:border-ink',
		danger: 'bg-alert text-paper hover:opacity-90'
	};

	const SIZES: Record<Size, string> = {
		sm: 'h-10 px-4 text-[13px]',
		md: 'h-11 px-6 text-[15px]',
		lg: 'h-14 px-8 text-[17px]'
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
