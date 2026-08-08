<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import CartLine from '$lib/components/CartLine.svelte';
	import Alert from '$lib/ui/Alert.svelte';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Price from '$lib/ui/Price.svelte';
	import type { PageData } from './$types';

	type Props = { data: PageData };

	let { data }: Props = $props();

	let pendingIds: number[] = $state([]);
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

	async function mutate(id: number, run: () => Promise<Response>) {
		pendingIds = [...pendingIds, id];
		errorMessage = '';

		try {
			const response = await run();

			if (!response.ok) {
				const payload: unknown = await response.json().catch(() => null);

				errorMessage = readMessage(payload, 'Не получилось обновить корзину. Попробуйте ещё раз.');
				return;
			}

			await invalidateAll();
		} catch {
			errorMessage = 'Сеть недоступна. Попробуйте ещё раз.';
		} finally {
			pendingIds = pendingIds.filter((pendingId) => pendingId !== id);
		}
	}

	function changeQuantity(id: number, quantity: number) {
		void mutate(id, () =>
			fetch(`/api/cart/items/${id}`, {
				method: 'PATCH',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ quantity })
			})
		);
	}

	function remove(id: number) {
		void mutate(id, () => fetch(`/api/cart/items/${id}`, { method: 'DELETE' }));
	}
</script>

<svelte:head><title>Корзина — PrintLab</title></svelte:head>

<div class="wrap sec">
	<h1 class="text-h1">Корзина</h1>

	{#if data.cart.lines.length === 0}
		<div class="mt-10">
			<EmptyState
				title="В корзине пока пусто"
				description="Загрузите свою модель или выберите вещь из каталога — она появится здесь."
			>
				{#snippet action()}
					<Button href={resolve('/')}>На главную</Button>
				{/snippet}
			</EmptyState>
		</div>
	{:else}
		<div class="mt-10 grid gap-8 lg:grid-cols-[1fr_20rem]">
			<div class="rounded-lg border border-line bg-paper px-6">
				{#each data.cart.lines as line (line.id)}
					<CartLine
						{line}
						currency={data.cart.currency}
						disabled={pendingIds.includes(line.id)}
						onQuantityChange={changeQuantity}
						onRemove={remove}
					/>
				{/each}
			</div>

			<div class="h-fit rounded-lg bg-ink p-6 text-paper">
				<p class="eyebrow text-paper/50">Итого</p>
				<div class="mt-4 flex items-baseline justify-between border-t border-paper/20 pt-4">
					<span class="text-[15px] text-paper/70">{data.cart.itemsCount} шт.</span>
					<Price cents={data.cart.totalCents} currency={data.cart.currency} size="lg" />
				</div>
				<Button href={resolve('/checkout')} class="mt-6 w-full">Оформить заказ</Button>
			</div>
		</div>

		{#if errorMessage}
			<div class="mt-6"><Alert tone="danger" title="Ошибка">{errorMessage}</Alert></div>
		{/if}
	{/if}
</div>
