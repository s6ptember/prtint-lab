<script lang="ts">
	import { resolve } from '$app/paths';
	import Alert from '$lib/ui/Alert.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Field from '$lib/ui/Field.svelte';
	import Input from '$lib/ui/Input.svelte';
	import Price from '$lib/ui/Price.svelte';
	import Textarea from '$lib/ui/Textarea.svelte';
	import type { ActionData, PageData } from './$types';

	type Props = { data: PageData; form: ActionData };

	let { data, form }: Props = $props();

	const values = $derived(
		form?.values ?? {
			name: '',
			phone: '',
			email: '',
			city: '',
			address: '',
			postcode: '',
			comment: ''
		}
	);
	const errors = $derived(form?.errors ?? {});
</script>

<svelte:head><title>Оформление заказа — PrintLab</title></svelte:head>

<div class="wrap sec">
	<h1 class="text-h1">Оформление заказа</h1>

	{#if data.cart.lines.length === 0}
		<div class="mt-8">
			<Alert tone="warning" title="Корзина пуста">
				Добавьте что-нибудь в корзину, прежде чем оформлять заказ.
			</Alert>
			<Button href={resolve('/')} class="mt-6">На главную</Button>
		</div>
	{:else}
		{#if data.cancelled}
			<div class="mt-8">
				<Alert tone="warning" title="Оплата отменена">
					Заказ не оплачен. Корзина сохранена, можно попробовать ещё раз.
				</Alert>
			</div>
		{/if}

		{#if form?.message}
			<div class="mt-8">
				<Alert tone="danger" title="Не получилось оформить заказ">{form.message}</Alert>
			</div>
		{/if}

		<form method="POST" class="mt-10 grid gap-8 lg:grid-cols-[1fr_20rem]">
			<div class="flex flex-col gap-6">
				<div class="rounded-lg border border-line bg-paper p-6">
					<p class="eyebrow">Контакты</p>
					<div class="mt-4 grid gap-4 sm:grid-cols-2">
						<Field label="Имя" for="name" error={errors.name}>
							<Input id="name" name="name" value={values.name} invalid={Boolean(errors.name)} />
						</Field>
						<Field label="Телефон" for="phone" error={errors.phone}>
							<Input
								id="phone"
								name="phone"
								type="tel"
								value={values.phone}
								invalid={Boolean(errors.phone)}
							/>
						</Field>
						<Field label="Email" for="email" error={errors.email} class="sm:col-span-2">
							<Input
								id="email"
								name="email"
								type="email"
								value={values.email}
								invalid={Boolean(errors.email)}
							/>
						</Field>
					</div>
				</div>

				<div class="rounded-lg border border-line bg-paper p-6">
					<p class="eyebrow">Адрес доставки</p>
					<div class="mt-4 grid gap-4 sm:grid-cols-2">
						<Field label="Город" for="city" error={errors.city}>
							<Input id="city" name="city" value={values.city} invalid={Boolean(errors.city)} />
						</Field>
						<Field label="Индекс" for="postcode" error={errors.postcode}>
							<Input
								id="postcode"
								name="postcode"
								value={values.postcode}
								invalid={Boolean(errors.postcode)}
							/>
						</Field>
						<Field label="Адрес" for="address" error={errors.address} class="sm:col-span-2">
							<Input
								id="address"
								name="address"
								value={values.address}
								invalid={Boolean(errors.address)}
							/>
						</Field>
						<Field label="Комментарий" for="comment" class="sm:col-span-2">
							<Textarea id="comment" name="comment" rows={3} value={values.comment} />
						</Field>
					</div>
				</div>
			</div>

			<div class="h-fit rounded-lg bg-ink p-6 text-paper">
				<p class="eyebrow text-paper/50">Заказ</p>
				<div class="mt-4 flex flex-col gap-3 border-t border-paper/20 pt-4">
					{#each data.cart.lines as line (line.id)}
						<div class="flex items-baseline justify-between gap-4 text-small text-paper/80">
							<span>{line.title} × {line.quantity}</span>
							<Price cents={line.totalCents} currency={data.currency} size="sm" />
						</div>
					{/each}
				</div>
				<div class="mt-5 flex items-baseline justify-between border-t border-paper/20 pt-5">
					<span class="text-[15px] text-paper/70">Итого</span>
					<Price cents={data.cart.totalCents} currency={data.currency} size="lg" />
				</div>
				<Button type="submit" class="mt-6 w-full">Оплатить</Button>
			</div>
		</form>
	{/if}
</div>
