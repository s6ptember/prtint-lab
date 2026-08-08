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
	class="m-auto w-[min(44rem,calc(100vw-2rem))] rounded-xl border border-line bg-paper p-0 text-ink backdrop:bg-ink/60 {className}"
>
	<div class="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
		<h2 class="text-h2">{title}</h2>
		<button
			type="button"
			class="-mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-graphite transition-colors hover:bg-surface hover:text-ink"
			aria-label="Закрыть"
			onclick={() => (open = false)}
		>
			<svg
				class="h-5 w-5"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				aria-hidden="true"
			>
				<path d="M6 6l12 12M18 6 6 18" />
			</svg>
		</button>
	</div>
	<div class="px-6 py-5">
		{@render children()}
	</div>
</dialog>
