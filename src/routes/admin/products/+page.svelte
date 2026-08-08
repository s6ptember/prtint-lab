<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatMoney } from '$lib/domain/format';
	import Alert from '$lib/ui/Alert.svelte';
	import Badge from '$lib/ui/Badge.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Field from '$lib/ui/Field.svelte';
	import Input from '$lib/ui/Input.svelte';
	import Table from '$lib/ui/Table.svelte';
	import Textarea from '$lib/ui/Textarea.svelte';
	import type { ActionData, PageData } from './$types';

	type Props = { data: PageData; form: ActionData };

	let { data, form }: Props = $props();

	const columns = [
		{ key: 'title', label: 'Название' },
		{ key: 'priceCents', label: 'Цена' },
		{ key: 'isActive', label: 'Статус' },
		{ key: 'sortOrder', label: 'Порядок' },
		{ key: 'actions', label: '' }
	];
</script>

<svelte:head><title>Товары — админка PrintLab</title></svelte:head>

<h1 class="text-h1">Товары</h1>

{#if form?.message}
	<div class="mt-6">
		<Alert tone="danger" title="Не получилось сохранить">{form.message}</Alert>
	</div>
{/if}

<div class="mt-8 rounded-lg border border-line bg-paper p-6">
	<p class="eyebrow">Новый товар</p>
	<form
		method="POST"
		action="?/create"
		enctype="multipart/form-data"
		class="mt-4 grid gap-4 sm:grid-cols-2"
	>
		<Field label="Slug" for="slug" error={form?.errors?.slug} hint="Латиница, цифры, дефис">
			<Input
				id="slug"
				name="slug"
				value={form?.values?.slug ?? ''}
				invalid={Boolean(form?.errors?.slug)}
			/>
		</Field>
		<Field label="Название" for="title" error={form?.errors?.title}>
			<Input
				id="title"
				name="title"
				value={form?.values?.title ?? ''}
				invalid={Boolean(form?.errors?.title)}
			/>
		</Field>
		<Field label="Описание" for="description" class="sm:col-span-2">
			<Textarea id="description" name="description" value={form?.values?.description ?? ''} />
		</Field>
		<Field
			label="Цена, центы"
			for="priceCents"
			error={form?.errors?.priceCents}
			hint="Целое число, например 3400 = 34,00"
		>
			<Input
				id="priceCents"
				name="priceCents"
				value={form?.values?.priceCents ?? '0'}
				invalid={Boolean(form?.errors?.priceCents)}
			/>
		</Field>
		<Field label="Порядок сортировки" for="sortOrder" error={form?.errors?.sortOrder}>
			<Input id="sortOrder" name="sortOrder" value={form?.values?.sortOrder ?? '0'} />
		</Field>
		<Field label="GLB-модель" for="glb" error={form?.errors?.glb}>
			<input id="glb" name="glb" type="file" accept=".glb" class="text-small" />
		</Field>
		<Field label="Постер (картинка)" for="poster">
			<input id="poster" name="poster" type="file" accept="image/*" class="text-small" />
		</Field>
		<label class="flex items-center gap-2 text-small text-ink sm:col-span-2">
			<input type="checkbox" name="isActive" checked={form?.values?.isActive ?? true} />
			Активен на витрине
		</label>
		<div class="sm:col-span-2">
			<Button type="submit">Создать товар</Button>
		</div>
	</form>
</div>

<div class="mt-8">
	<Table {columns} rows={data.products}>
		{#snippet cell({ row, column })}
			{#if column.key === 'priceCents'}
				{formatMoney(row.priceCents, data.currency)}
			{:else if column.key === 'isActive'}
				<Badge tone={row.isActive ? 'success' : 'neutral'}>
					{row.isActive ? 'Активен' : 'Скрыт'}
				</Badge>
			{:else if column.key === 'actions'}
				<a
					href={resolve('/admin/products/[id]', { id: String(row.id) })}
					class="text-spec text-graphite underline-offset-4 hover:text-ink hover:underline"
				>
					Редактировать
				</a>
			{:else if column.key === 'title'}
				{row.title}
			{:else if column.key === 'sortOrder'}
				{row.sortOrder}
			{/if}
		{/snippet}
	</Table>
</div>
