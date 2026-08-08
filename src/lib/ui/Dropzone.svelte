<script lang="ts">
	type Props = {
		accept: string;
		maxBytes: number;
		onfile: (file: File) => void;
		disabled?: boolean;
		class?: string;
	};

	let { accept, maxBytes, onfile, disabled = false, class: className = '' }: Props = $props();

	let input: HTMLInputElement | undefined = $state();
	let dragOver = $state(false);
	let localError = $state('');

	const maxMegabytes = $derived(Math.round(maxBytes / (1024 * 1024)));

	function accepts(file: File): boolean {
		const extensions = accept
			.split(',')
			.map((item) => item.trim().toLowerCase())
			.filter((item) => item.startsWith('.'));

		return (
			extensions.length === 0 || extensions.some((ext) => file.name.toLowerCase().endsWith(ext))
		);
	}

	function handle(file: File | undefined) {
		if (!file) {
			return;
		}

		if (!accepts(file)) {
			localError = `Формат не подходит. Нужен файл ${accept}.`;
			return;
		}

		if (file.size > maxBytes) {
			localError = `Файл больше ${maxMegabytes} МБ. Уменьшите модель и попробуйте снова.`;
			return;
		}

		localError = '';
		onfile(file);
	}
</script>

<div class={className}>
	<button
		type="button"
		{disabled}
		class="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed px-6 py-10 text-center transition disabled:cursor-not-allowed disabled:opacity-50 {dragOver
			? 'border-accent-500 bg-accent-50'
			: 'border-ink-200 bg-white hover:border-accent-300 hover:bg-ink-50'}"
		ondragover={(event) => {
			event.preventDefault();
			dragOver = true;
		}}
		ondragleave={() => (dragOver = false)}
		ondrop={(event) => {
			event.preventDefault();
			dragOver = false;
			handle(event.dataTransfer?.files[0]);
		}}
		onclick={() => input?.click()}
	>
		<span class="text-sm font-semibold text-ink-900">Перетащите файл {accept} сюда</span>
		<span class="text-sm text-ink-500">или нажмите, чтобы выбрать. До {maxMegabytes} МБ</span>
	</button>

	<input
		bind:this={input}
		type="file"
		{accept}
		class="hidden"
		onchange={(event) => {
			handle(event.currentTarget.files?.[0]);
			event.currentTarget.value = '';
		}}
	/>

	{#if localError}
		<p class="mt-2 text-sm text-red-600">{localError}</p>
	{/if}
</div>
