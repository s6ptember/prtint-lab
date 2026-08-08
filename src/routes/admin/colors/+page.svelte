<script lang="ts">
	import Button from '$lib/ui/Button.svelte';
	import ColorSwatch from '$lib/ui/ColorSwatch.svelte';
	import Field from '$lib/ui/Field.svelte';
	import Input from '$lib/ui/Input.svelte';
	import type { ActionData, PageData } from './$types';

	type Props = { data: PageData; form: ActionData };

	let { data, form }: Props = $props();
</script>

<svelte:head><title>Цвета — админка PrintLab</title></svelte:head>

<h1 class="text-h1">Цвета</h1>

<div class="mt-8 rounded-lg border border-line bg-paper p-6">
	<p class="eyebrow">Новый цвет</p>
	<form method="POST" action="?/create" class="mt-4 grid items-end gap-4 sm:grid-cols-4">
		<Field
			label="Название"
			for="new-name"
			error={form?.id === null ? form?.errors?.name : undefined}
		>
			<Input
				id="new-name"
				name="name"
				value={form?.id === null ? (form?.values?.name ?? '') : ''}
			/>
		</Field>
		<Field label="HEX" for="new-hex" error={form?.id === null ? form?.errors?.hex : undefined}>
			<Input
				id="new-hex"
				name="hex"
				value={form?.id === null ? (form?.values?.hex ?? '#000000') : '#000000'}
			/>
		</Field>
		<Field label="Порядок сортировки" for="new-sortOrder">
			<Input id="new-sortOrder" name="sortOrder" value="0" />
		</Field>
		<label class="flex items-center gap-2 text-small text-ink">
			<input type="checkbox" name="isActive" checked />
			Активен
		</label>
		<div class="sm:col-span-4">
			<Button type="submit" size="sm">Добавить цвет</Button>
		</div>
	</form>
</div>

<div class="mt-8 flex flex-col gap-3">
	{#each data.colors as color (color.id)}
		<form
			method="POST"
			action="?/update"
			class="grid items-end gap-4 rounded-lg border border-line bg-paper p-4 sm:grid-cols-[auto_1fr_1fr_8rem_auto_auto]"
		>
			<input type="hidden" name="id" value={color.id} />
			<ColorSwatch color={{ id: color.id, name: color.name, hex: color.hex }} onselect={() => {}} />
			<Field label="Название" error={form?.id === color.id ? form?.errors?.name : undefined}>
				<Input
					name="name"
					value={form?.id === color.id ? (form?.values?.name ?? color.name) : color.name}
				/>
			</Field>
			<Field label="HEX" error={form?.id === color.id ? form?.errors?.hex : undefined}>
				<Input
					name="hex"
					value={form?.id === color.id ? (form?.values?.hex ?? color.hex) : color.hex}
				/>
			</Field>
			<Field label="Порядок">
				<Input name="sortOrder" value={String(color.sortOrder)} />
			</Field>
			<label class="flex items-center gap-2 text-small text-ink">
				<input type="checkbox" name="isActive" checked={color.isActive} />
				Активен
			</label>
			<Button type="submit" size="sm" variant="ghost">Сохранить</Button>
		</form>
	{/each}
</div>
