<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		open?: boolean;
		title: string;
		class?: string;
		children: Snippet;
	};

	let { open = $bindable(false), title, class: className = '', children }: Props = $props();

	let dialog: HTMLDialogElement | undefined = $state();

	$effect(() => {
		if (!dialog) {
			return;
		}

		if (open && !dialog.open) {
			dialog.showModal();
		}

		if (!open && dialog.open) {
			dialog.close();
		}
	});
</script>

<dialog
	bind:this={dialog}
	onclose={() => (open = false)}
	onclick={(event) => {
		if (event.target === dialog) {
			open = false;
		}
	}}
	class="m-auto w-[min(42rem,calc(100vw-2rem))] rounded-sheet bg-white p-0 text-ink-900 shadow-pop backdrop:bg-ink-950/60 {className}"
>
	<div class="flex items-start justify-between gap-4 border-b border-ink-100 px-6 py-4">
		<h2 class="text-lg font-semibold">{title}</h2>
		<button
			type="button"
			class="rounded-control px-2 py-1 text-sm text-ink-500 transition hover:bg-ink-100 hover:text-ink-900"
			onclick={() => (open = false)}
		>
			Закрыть
		</button>
	</div>
	<div class="px-6 py-5">
		{@render children()}
	</div>
</dialog>
