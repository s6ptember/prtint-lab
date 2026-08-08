<script lang="ts">
	import Alert from '$lib/ui/Alert.svelte';
	import Dropzone from '$lib/ui/Dropzone.svelte';
	import Spinner from '$lib/ui/Spinner.svelte';
	import type { UploadResult } from '$lib/types';

	type Props = {
		maxBytes: number;
		onuploaded: (file: File, result: UploadResult) => void;
	};

	let { maxBytes, onuploaded }: Props = $props();

	let uploading = $state(false);
	let errorMessage = $state('');

	function readMessage(payload: unknown, fallback: string): string {
		if (typeof payload === 'object' && payload !== null && 'message' in payload) {
			const { message } = payload as { message: unknown };

			if (typeof message === 'string' && message.length > 0) {
				return message;
			}
		}

		return fallback;
	}

	function isUploadResult(payload: unknown): payload is UploadResult {
		if (typeof payload !== 'object' || payload === null) {
			return false;
		}

		const candidate = payload as Partial<UploadResult>;

		return (
			typeof candidate.uploadId === 'string' &&
			typeof candidate.suggestedSizeMm === 'number' &&
			typeof candidate.unitPriceCents === 'number' &&
			typeof candidate.stats === 'object' &&
			candidate.stats !== null
		);
	}

	async function upload(file: File) {
		uploading = true;
		errorMessage = '';

		try {
			const body = new FormData();
			body.set('file', file);

			const response = await fetch('/api/uploads', { method: 'POST', body });
			const payload: unknown = await response.json().catch(() => null);

			if (!response.ok) {
				errorMessage = readMessage(payload, 'Файл не загрузился. Попробуйте ещё раз.');
				return;
			}

			if (!isUploadResult(payload)) {
				errorMessage = 'Сервер вернул неожиданный ответ. Обновите страницу.';
				return;
			}

			onuploaded(file, payload);
		} catch {
			errorMessage = 'Сеть недоступна. Проверьте соединение и загрузите файл заново.';
		} finally {
			uploading = false;
		}
	}
</script>

<div class="flex flex-col gap-3">
	<Dropzone accept=".stl" {maxBytes} disabled={uploading} onfile={upload} />

	{#if uploading}
		<p class="flex items-center gap-2 text-small text-graphite">
			<Spinner size="sm" />
			Считаем объём и габариты модели
		</p>
	{/if}

	{#if errorMessage}
		<Alert tone="danger" title="Файл не открылся">{errorMessage}</Alert>
	{/if}
</div>
