<script lang="ts">
	import { resolve } from '$app/paths';
	import Alert from '$lib/ui/Alert.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Field from '$lib/ui/Field.svelte';
	import Input from '$lib/ui/Input.svelte';
	import Textarea from '$lib/ui/Textarea.svelte';
	import type { ActionData, PageData } from './$types';

	type Props = { data: PageData; form: ActionData };

	let { data, form }: Props = $props();

	const values = $derived(
		form?.values ?? {
			slug: data.product.slug,
			title: data.product.title,
			description: data.product.description,
			priceCents: String(data.product.priceCents),
			sortOrder: String(data.product.sortOrder),
			isActive: data.product.isActive
		}
	);
</script>

<svelte:head><title>{data.product.title} — админка PrintLab</title></svelte:head>

<a href={resolve('/admin/products')} class="text-spec text-graphite hover:text-ink">← Товары</a>
<h1 class="mt-2 text-h1">{data.product.title}</h1>

{#if form?.message}
	<div class="mt-6">
		<Alert tone="danger" title="Не получилось сохранить">{form.message}</Alert>
	</div>
{/if}

<form
	method="POST"
	action="?/update"
	enctype="multipart/form-data"
	class="mt-8 grid gap-4 rounded-lg border border-line bg-paper p-6 sm:grid-cols-2"
>
	<Field label="Slug" for="slug" error={form?.errors?.slug}>
		<Input id="slug" name="slug" value={values.slug} invalid={Boolean(form?.errors?.slug)} />
	</Field>
	<Field label="Название" for="title" error={form?.errors?.title}>
		<Input id="title" name="title" value={values.title} invalid={Boolean(form?.errors?.title)} />
	</Field>
	<Field label="Описание" for="description" class="sm:col-span-2">
		<Textarea id="description" name="description" value={values.description} />
	</Field>
	<Field label="Цена, центы" for="priceCents" error={form?.errors?.priceCents}>
		<Input id="priceCents" name="priceCents" value={values.priceCents} />
	</Field>
	<Field label="Порядок сортировки" for="sortOrder" error={form?.errors?.sortOrder}>
		<Input id="sortOrder" name="sortOrder" value={values.sortOrder} />
	</Field>
	<Field label="Заменить GLB-модель" for="glb" hint="Оставьте пустым, чтобы не менять">
		<input id="glb" name="glb" type="file" accept=".glb" class="text-small" />
	</Field>
	<Field label="Заменить постер" for="poster" hint="Оставьте пустым, чтобы не менять">
		<input id="poster" name="poster" type="file" accept="image/*" class="text-small" />
	</Field>
	<label class="flex items-center gap-2 text-small text-ink sm:col-span-2">
		<input type="checkbox" name="isActive" checked={values.isActive} />
		Активен на витрине
	</label>
	<div class="sm:col-span-2">
		<Button type="submit">Сохранить</Button>
	</div>
</form>
