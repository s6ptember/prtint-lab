<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatMm } from '$lib/domain/format';
	import Alert from '$lib/ui/Alert.svelte';
	import Badge from '$lib/ui/Badge.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Price from '$lib/ui/Price.svelte';
	import type { OrderStatus } from '$lib/types';
	import type { ActionData, PageData } from './$types';

	type Props = { data: PageData; form: ActionData };

	let { data, form }: Props = $props();

	const STATUS_LABEL: Record<OrderStatus, string> = {
		pending: 'Ожидает оплаты',
		paid: 'Оплачен',
		failed: 'Не оплачен',
		cancelled: 'Отменён'
	};

	const STATUS_TONE: Record<OrderStatus, 'neutral' | 'success' | 'warning' | 'danger'> = {
		pending: 'warning',
		paid: 'success',
		failed: 'danger',
		cancelled: 'neutral'
	};

	const canCancel = $derived(data.order.status === 'pending' || data.order.status === 'failed');
</script>

<svelte:head><title>Заказ {data.order.number} — админка PrintLab</title></svelte:head>

<a href={resolve('/admin/orders')} class="text-spec text-graphite hover:text-ink">← Заказы</a>

<div class="mt-2 flex flex-wrap items-baseline justify-between gap-4">
	<h1 class="text-h1">Заказ {data.order.number}</h1>
	<Badge tone={STATUS_TONE[data.order.status]}>{STATUS_LABEL[data.order.status]}</Badge>
</div>

{#if form?.message}
	<div class="mt-6"><Alert tone="danger" title="Не получилось">{form.message}</Alert></div>
{/if}

<div class="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
	<div class="rounded-lg border border-line bg-paper px-6">
		{#each data.order.lines as line, index (index)}
			<div class="flex flex-wrap items-center gap-4 border-b border-line py-6 last:border-0">
				<div class="flex-1">
					<p class="text-[15px] font-medium text-ink">{line.title}</p>
					<p class="mono-spec">
						{line.colorName}{#if line.targetSizeMm !== null}
							· {formatMm(line.targetSizeMm)}{/if}
						· {line.quantity} шт.
					</p>
					{#if line.stlUrl}
						<a
							href={line.stlUrl}
							download
							rel="external"
							class="mt-1 inline-block text-spec text-graphite underline-offset-4 hover:text-ink hover:underline"
						>
							Скачать STL
						</a>
					{/if}
				</div>
				<Price cents={line.totalCents} currency={data.order.currency} />
			</div>
		{/each}
	</div>

	<div class="flex flex-col gap-6">
		<div class="rounded-lg border border-line bg-paper p-6">
			<p class="eyebrow">Контакты</p>
			<p class="mt-3 text-[15px]">{data.order.customerName}</p>
			<p class="mono-spec">{data.order.customerPhone}</p>
			<p class="mono-spec">{data.order.customerEmail}</p>
		</div>

		<div class="rounded-lg border border-line bg-paper p-6">
			<p class="eyebrow">Адрес</p>
			<p class="mt-3 text-[15px]">{data.order.addressCity}, {data.order.addressLine}</p>
			<p class="mono-spec">{data.order.addressPostcode}</p>
			{#if data.order.comment}
				<p class="mt-3 text-small text-graphite">{data.order.comment}</p>
			{/if}
		</div>

		<div class="rounded-lg bg-ink p-6 text-paper">
			<p class="eyebrow text-paper/50">Итого</p>
			<div class="mt-3 flex items-baseline justify-between border-t border-paper/20 pt-3">
				<span class="text-[15px] text-paper/70">Сумма</span>
				<Price cents={data.order.totalCents} currency={data.order.currency} size="lg" />
			</div>
		</div>

		{#if canCancel}
			<form method="POST" action="?/cancel">
				<Button type="submit" variant="danger" class="w-full">Отменить заказ</Button>
			</form>
		{/if}
	</div>
</div>
