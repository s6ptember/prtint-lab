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
	class="rounded-full outline-offset-2 transition focus-visible:outline-2 focus-visible:outline-accent-500 {selected
		? 'ring-2 ring-accent-500 ring-offset-2'
		: 'hover:scale-105'}"
>
	<svg viewBox="0 0 36 36" class="size-9" aria-hidden="true">
		<circle cx="18" cy="18" r="18" fill={color.hex} />
		<circle cx="18" cy="18" r="17.5" fill="none" stroke="#101017" stroke-opacity="0.12" />
	</svg>
</button>
