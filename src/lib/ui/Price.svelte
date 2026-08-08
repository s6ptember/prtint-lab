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
		sm: 'text-sm font-medium',
		md: 'text-lg font-semibold',
		lg: 'text-3xl font-semibold tracking-tight'
	};
</script>

<span
	class="tabular-nums transition-opacity {SIZES[size]} {muted
		? 'opacity-40'
		: 'opacity-100'} {className}"
>
	{formatMoney(cents, currency)}
</span>
