<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatMoney } from '$lib/domain/format';
	import Badge from '$lib/ui/Badge.svelte';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Select from '$lib/ui/Select.svelte';
	import Table from '$lib/ui/Table.svelte';
	import type { OrderStatus } from '$lib/types';
	import type { PageData } from './$types';

	type Props = { data: PageData };

	let { data }: Props = $props();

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

	const STATUS_OPTIONS = [
		{ value: '', label: 'Все статусы' },
		{ value: 'pending', label: STATUS_LABEL.pending },
		{ value: 'paid', label: STATUS_LABEL.paid },
		{ value: 'failed', label: STATUS_LABEL.failed },
		{ value: 'cancelled', label: STATUS_LABEL.cancelled }
	];

	const columns = [
		{ key: 'number', label: 'Номер' },
		{ key: 'customerName', label: 'Клиент' },
		{ key: 'totalCents', label: 'Сумма' },
		{ key: 'status', label: 'Статус' }
	];
</script>

<svelte:head><title>Заказы — админка PrintLab</title></svelte:head>

<h1 class="text-h1">Заказы</h1>

<form method="GET" action={resolve('/admin/orders')} class="mt-6 flex max-w-md items-end gap-3">
	<div class="flex-1">
		<Select name="status" options={STATUS_OPTIONS} value={data.status ?? ''} />
	</div>
	<Button type="submit" variant="ghost" size="sm">Показать</Button>
</form>

<div class="mt-6">
	{#if data.orders.length === 0}
		<EmptyState title="Заказов пока нет" description="Здесь появятся заказы после первой оплаты." />
	{:else}
		<Table {columns} rows={data.orders}>
			{#snippet cell({ row, column })}
				{#if column.key === 'number'}
					<a
						href={resolve('/admin/orders/[number]', { number: row.number })}
						class="text-ink underline-offset-4 hover:underline"
					>
						{row.number}
					</a>
				{:else if column.key === 'customerName'}
					{row.customerName}
				{:else if column.key === 'totalCents'}
					{formatMoney(row.totalCents, row.currency)}
				{:else if column.key === 'status'}
					<Badge tone={STATUS_TONE[row.status]}>{STATUS_LABEL[row.status]}</Badge>
				{/if}
			{/snippet}
		</Table>
	{/if}
</div>
