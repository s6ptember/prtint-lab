<script lang="ts">
	import { formatMm } from '$lib/domain/format';
	import Alert from '$lib/ui/Alert.svelte';
	import Badge from '$lib/ui/Badge.svelte';
	import Price from '$lib/ui/Price.svelte';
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
</script>

<svelte:head><title>Заказ {data.order.number} — PrintLab</title></svelte:head>

<div class="wrap max-w-3xl sec">
	<div class="flex flex-wrap items-baseline justify-between gap-4">
		<h1 class="text-h1">Заказ {data.order.number}</h1>
		<Badge tone={STATUS_TONE[data.order.status]}>{STATUS_LABEL[data.order.status]}</Badge>
	</div>

	{#if data.order.status === 'pending'}
		<div class="mt-6">
			<Alert tone="warning" title="Платёж обрабатывается">
				Мы ещё не получили подтверждение от банка. Обновите страницу через минуту — статус сменится
				на «Оплачен» автоматически.
			</Alert>
		</div>
	{/if}

	<div class="mt-8 rounded-lg border border-line bg-paper px-6">
		{#each data.order.lines as line, index (index)}
			<div class="flex gap-4 border-b border-line py-6 last:border-0">
				<div class="flex-1">
					<p class="text-[15px] font-medium text-ink">{line.title}</p>
					<p class="mono-spec">
						{line.colorName}{#if line.targetSizeMm !== null}
							· {formatMm(line.targetSizeMm)}{/if}
						· {line.quantity} шт.
					</p>
				</div>
				<Price cents={line.totalCents} currency={data.order.currency} />
			</div>
		{/each}
	</div>

	<div class="mt-6 flex items-baseline justify-between rounded-lg bg-ink p-6 text-paper">
		<span class="text-[15px] text-paper/70">Итого</span>
		<Price cents={data.order.totalCents} currency={data.order.currency} size="lg" />
	</div>
</div>
