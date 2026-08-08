<script lang="ts">
	type Props = {
		size?: 'sm' | 'md' | 'lg';
		class?: string;
	};

	let { size = 'md', class: className = '' }: Props = $props();

	const SIZES: Record<'sm' | 'md' | 'lg', string> = {
		sm: 'size-3.5 border-2',
		md: 'size-5 border-2',
		lg: 'size-8 border-[3px]'
	};
</script>

<span
	class="inline-block animate-spin rounded-full border-current border-t-transparent {SIZES[
		size
	]} {className}"
	aria-hidden="true"
></span>
