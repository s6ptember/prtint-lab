<script lang="ts">
	import { formatMoney } from '$lib/domain/format';
	import type { Cents } from '$lib/types';

	type Size = 'sm' | 'md' | 'lg';

	type Props = {
		cents: Cents;
		currency: string;
		size?: Size;
		muted?: boolean;
		class?: string;
	};

	let { cents, currency, size = 'md', muted = false, class: className = '' }: Props = $props();

	const SIZES: Record<Size, string> = {
		sm: 'font-mono text-[13px]',
		md: 'font-display text-2xl',
		lg: 'font-display text-5xl'
	};
</script>

<span
	class="leading-none transition-opacity {SIZES[size]} {muted
		? 'opacity-35'
		: 'opacity-100'} {className}"
>
	{formatMoney(cents, currency)}
</span>
