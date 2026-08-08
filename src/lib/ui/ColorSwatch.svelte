<script lang="ts">
	import type { ColorView } from '$lib/types';

	type Props = {
		color: ColorView;
		selected?: boolean;
		onselect: (color: ColorView) => void;
	};

	let { color, selected = false, onselect }: Props = $props();
</script>

<button
	type="button"
	title={color.name}
	aria-label={color.name}
	aria-pressed={selected}
	onclick={() => onselect(color)}
	class="h-11 w-11 overflow-hidden rounded-full transition-colors {selected
		? 'border-2 border-ink'
		: 'border border-line hover:border-ink'}"
>
	<svg viewBox="0 0 44 44" class="h-full w-full" aria-hidden="true">
		<rect width="44" height="44" fill={color.hex} />
	</svg>
</button>
