<script lang="ts">
	import Alert from '$lib/ui/Alert.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Field from '$lib/ui/Field.svelte';
	import Input from '$lib/ui/Input.svelte';
	import type { ActionData, PageData } from './$types';

	type Props = { data: PageData; form: ActionData };

	let { data, form }: Props = $props();

	const values = $derived(
		form?.values ?? {
			basePriceCents: String(data.settings.basePriceCents),
			pricePerCm3Cents: String(data.settings.pricePerCm3Cents),
			minPriceCents: String(data.settings.minPriceCents),
			minSizeMm: String(data.settings.minSizeMm),
			maxSizeMm: String(data.settings.maxSizeMm)
		}
	);
	const errors = $derived(form?.errors ?? {});
</script>

<svelte:head><title>Настройки — админка PrintLab</title></svelte:head>

<h1 class="text-h1">Настройки</h1>

{#if form?.message}
	<div class="mt-6">
		<Alert tone="danger" title="Не получилось сохранить">{form.message}</Alert>
	</div>
{:else if form && !form.message}
	<div class="mt-6"><Alert tone="success" title="Сохранено" /></div>
{/if}

<form
	method="POST"
	enctype="multipart/form-data"
	class="mt-8 grid gap-4 rounded-lg border border-line bg-paper p-6 sm:grid-cols-2"
>
	<Field
		label="Базовая цена, центы"
		for="basePriceCents"
		error={errors.basePriceCents}
		hint="Прибавляется к любой печати"
	>
		<Input id="basePriceCents" name="basePriceCents" value={values.basePriceCents} />
	</Field>
	<Field label="Цена за см³, центы" for="pricePerCm3Cents" error={errors.pricePerCm3Cents}>
		<Input id="pricePerCm3Cents" name="pricePerCm3Cents" value={values.pricePerCm3Cents} />
	</Field>
	<Field label="Минимальная цена, центы" for="minPriceCents" error={errors.minPriceCents}>
		<Input id="minPriceCents" name="minPriceCents" value={values.minPriceCents} />
	</Field>
	<Field label="Минимальный размер, мм" for="minSizeMm" error={errors.minSizeMm}>
		<Input id="minSizeMm" name="minSizeMm" value={values.minSizeMm} />
	</Field>
	<Field label="Максимальный размер, мм" for="maxSizeMm" error={errors.maxSizeMm}>
		<Input id="maxSizeMm" name="maxSizeMm" value={values.maxSizeMm} />
	</Field>
	<Field label="Hero-модель, GLB" for="heroGlb" hint="Оставьте пустым, чтобы не менять">
		<input id="heroGlb" name="heroGlb" type="file" accept=".glb" class="text-small" />
	</Field>
	<div class="sm:col-span-2">
		<Button type="submit">Сохранить настройки</Button>
	</div>
</form>
