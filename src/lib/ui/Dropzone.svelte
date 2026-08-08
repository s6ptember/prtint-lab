<script lang="ts">
	import Button from './Button.svelte';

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
	const format = $derived(accept.replace(/\./g, '').toUpperCase());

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
			localError = `Формат не подходит. Нужен файл ${format}.`;
			return;
		}

		if (file.size > maxBytes) {
			localError = `Файл больше ${maxMegabytes} МБ. Уменьшите модель и загрузите заново.`;
			return;
		}

		localError = '';
		onfile(file);
	}
</script>

<div class={className}>
	<div
		role="group"
		aria-label="Загрузка файла {format}"
		class="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed plate p-10 text-center transition-colors {disabled
			? 'border-line bg-surface opacity-60'
			: dragOver
				? 'border-ink bg-mint/15'
				: 'border-graphite bg-paper'}"
		ondragover={(event) => {
			event.preventDefault();
			dragOver = true;
		}}
		ondragleave={() => (dragOver = false)}
		ondrop={(event) => {
			event.preventDefault();
			dragOver = false;

			if (!disabled) {
				handle(event.dataTransfer?.files[0]);
			}
		}}
	>
		<svg
			class="h-10 w-10 text-ink"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M12 16V4m0 0L8 8m4-4 4 4" />
			<path d="M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" />
		</svg>

		<p class="font-display text-2xl text-ink">Перетащите {format} сюда</p>
		<p class="max-w-xs text-small text-graphite">
			До {maxMegabytes} МБ. Размеры считаем в миллиметрах и показываем модель прямо в браузере.
		</p>

		<Button size="sm" {disabled} onclick={() => input?.click()}>Выбрать файл</Button>
	</div>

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
		<p class="mt-3 text-spec text-alert">{localError}</p>
	{/if}
</div>
