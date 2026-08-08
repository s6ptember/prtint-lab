<script lang="ts">
	type Props = {
		size?: 'sm' | 'md' | 'lg';
		class?: string;
	};

	let { size = 'md', class: className = '' }: Props = $props();

	const SIZES: Record<'sm' | 'md' | 'lg', string> = {
		sm: 'h-3.5 w-3.5 border-2',
		md: 'h-5 w-5 border-2',
		lg: 'h-8 w-8 border-[3px]'
	};
</script>

<span
	class="inline-block animate-spin rounded-full border-current border-t-transparent {SIZES[
		size
	]} {className}"
	aria-hidden="true"
></span>
