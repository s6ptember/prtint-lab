<script lang="ts">
	import Alert from '$lib/ui/Alert.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Field from '$lib/ui/Field.svelte';
	import Input from '$lib/ui/Input.svelte';
	import type { ActionData } from './$types';

	type Props = { form: ActionData };

	let { form }: Props = $props();
</script>

<svelte:head><title>Вход в админку — PrintLab</title></svelte:head>

<div class="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
	<h1 class="text-h2">Вход в админку</h1>

	{#if form?.message}
		<div class="mt-4"><Alert tone="danger" title="Ошибка входа">{form.message}</Alert></div>
	{/if}

	<form method="POST" class="mt-6 flex flex-col gap-4">
		<Field label="Пароль" for="password">
			<Input id="password" name="password" type="password" />
		</Field>
		<Button type="submit">Войти</Button>
	</form>
</div>
