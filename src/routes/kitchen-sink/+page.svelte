<script lang="ts">
	import Alert from '$lib/ui/Alert.svelte';
	import Badge from '$lib/ui/Badge.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Card from '$lib/ui/Card.svelte';
	import ColorSwatch from '$lib/ui/ColorSwatch.svelte';
	import Dropzone from '$lib/ui/Dropzone.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Field from '$lib/ui/Field.svelte';
	import Input from '$lib/ui/Input.svelte';
	import Modal from '$lib/ui/Modal.svelte';
	import Price from '$lib/ui/Price.svelte';
	import QuantityStepper from '$lib/ui/QuantityStepper.svelte';
	import RangeInput from '$lib/ui/RangeInput.svelte';
	import Select from '$lib/ui/Select.svelte';
	import Spinner from '$lib/ui/Spinner.svelte';
	import Table from '$lib/ui/Table.svelte';
	import Textarea from '$lib/ui/Textarea.svelte';
	import type { ColorView } from '$lib/types';

	const COLORS: ColorView[] = [
		{ id: 1, name: 'Графит', hex: '#26262b' },
		{ id: 2, name: 'Молочный', hex: '#f2efe9' },
		{ id: 3, name: 'Коралл', hex: '#e2553d' },
		{ id: 4, name: 'Индиго', hex: '#3b4cca' }
	];

	const SELECT_OPTIONS = [
		{ value: 'pla', label: 'PLA' },
		{ value: 'petg', label: 'PETG' },
		{ value: 'resin', label: 'Смола' }
	];

	const TABLE_COLUMNS = [
		{ key: 'number', label: 'Заказ', width: 'w-32' },
		{ key: 'status', label: 'Статус' },
		{ key: 'total', label: 'Сумма' }
	];

	const TABLE_ROWS = [
		{ number: 'PL-000001', status: 'paid', total: 5400 },
		{ number: 'PL-000002', status: 'pending', total: 12900 }
	];

	let textValue = $state('Тестовое значение');
	let emailValue = $state('');
	let textareaValue = $state('');
	let selectValue = $state('pla');
	let sizeValue = $state(120);
	let quantityValue = $state(3);
	let selectedColorId = $state(1);
	let modalOpen = $state(false);
	let droppedName = $state('');
</script>

<div class="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-12 sm:px-6">
	<header class="flex flex-col gap-1">
		<h1 class="text-2xl font-semibold tracking-tight">Kitchen sink</h1>
		<p class="text-sm text-ink-500">Все примитивы из раздела 12 во всех состояниях</p>
	</header>

	<section class="flex flex-col gap-3">
		<h2 class="text-sm font-semibold tracking-wide text-ink-500 uppercase">Button</h2>
		<div class="flex flex-wrap items-center gap-3">
			<Button size="sm">Маленькая</Button>
			<Button>Обычная</Button>
			<Button size="lg">Большая</Button>
			<Button variant="ghost">Призрак</Button>
			<Button variant="danger">Удалить</Button>
			<Button loading>Грузится</Button>
			<Button disabled>Выключена</Button>
			<Button href="/kitchen-sink" variant="ghost">Ссылка</Button>
		</div>
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-sm font-semibold tracking-wide text-ink-500 uppercase">Поля ввода</h2>
		<div class="grid gap-4 md:grid-cols-2">
			<Field label="Имя" hint="Как к вам обращаться" for="ks-name">
				<Input id="ks-name" name="name" bind:value={textValue} placeholder="Иван" />
			</Field>
			<Field label="Почта" error="Введите корректный адрес" for="ks-email">
				<Input id="ks-email" type="email" name="email" bind:value={emailValue} invalid />
			</Field>
			<Field label="Материал" for="ks-material">
				<Select
					id="ks-material"
					name="material"
					options={SELECT_OPTIONS}
					bind:value={selectValue}
				/>
			</Field>
			<Field label="Отключённое поле" for="ks-disabled">
				<Input id="ks-disabled" disabled placeholder="Недоступно" />
			</Field>
			<Field label="Комментарий" class="md:col-span-2" for="ks-comment">
				<Textarea id="ks-comment" name="comment" rows={3} bind:value={textareaValue} />
			</Field>
		</div>
		<p class="text-sm text-ink-500">
			Значения: {textValue} / {emailValue || '—'} / {selectValue} / {textareaValue || '—'}
		</p>
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-sm font-semibold tracking-wide text-ink-500 uppercase">Card, Badge, Alert</h2>
		<div class="grid gap-4 md:grid-cols-2">
			<Card padding="sm">
				<p class="text-sm">Карточка с маленьким отступом</p>
			</Card>
			<Card>
				<div class="flex flex-wrap gap-2">
					<Badge>Нейтральный</Badge>
					<Badge tone="success">Оплачен</Badge>
					<Badge tone="warning">Ожидает</Badge>
					<Badge tone="danger">Отменён</Badge>
				</div>
			</Card>
		</div>
		<div class="grid gap-3 md:grid-cols-2">
			<Alert title="Просто сообщение" />
			<Alert tone="success" title="Заказ оплачен">Мы начали печать</Alert>
			<Alert tone="warning" title="Ждём оплату">Статус обновится автоматически</Alert>
			<Alert tone="danger" title="Файл не читается">Проверьте формат STL</Alert>
		</div>
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-sm font-semibold tracking-wide text-ink-500 uppercase">
			Конфигуратор: цвет, размер, количество, цена
		</h2>
		<div class="flex flex-wrap gap-3">
			{#each COLORS as color (color.id)}
				<ColorSwatch
					{color}
					selected={color.id === selectedColorId}
					onselect={(picked) => (selectedColorId = picked.id)}
				/>
			{/each}
		</div>
		<RangeInput bind:value={sizeValue} min={20} max={250} suffix=" мм" class="max-w-md" />
		<div class="flex flex-wrap items-center gap-4">
			<QuantityStepper bind:value={quantityValue} />
			<Price cents={1290} currency="usd" size="sm" />
			<Price cents={12900} currency="usd" />
			<Price cents={129000} currency="usd" size="lg" />
			<Price cents={129000} currency="usd" size="lg" muted />
		</div>
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-sm font-semibold tracking-wide text-ink-500 uppercase">Dropzone</h2>
		<Dropzone
			accept=".stl"
			maxBytes={52428800}
			onfile={(file) => (droppedName = `${file.name}, ${file.size} байт`)}
		/>
		{#if droppedName}
			<p class="text-sm text-ink-500">Выбран файл: {droppedName}</p>
		{/if}
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-sm font-semibold tracking-wide text-ink-500 uppercase">Spinner, Modal</h2>
		<div class="flex items-center gap-4 text-ink-500">
			<Spinner size="sm" />
			<Spinner />
			<Spinner size="lg" />
			<Button variant="ghost" onclick={() => (modalOpen = true)}>Открыть модалку</Button>
		</div>
		<Modal bind:open={modalOpen} title="Модалка">
			<p class="text-sm text-ink-600">Закрывается по Esc, по кнопке и по клику вне окна.</p>
		</Modal>
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-sm font-semibold tracking-wide text-ink-500 uppercase">Table</h2>
		<Table columns={TABLE_COLUMNS} rows={TABLE_ROWS} />
		<Table columns={TABLE_COLUMNS} rows={TABLE_ROWS}>
			{#snippet cell({ row, column })}
				{#if column.key === 'total'}
					<Price cents={Number(row.total)} currency="usd" size="sm" />
				{:else if column.key === 'status'}
					<Badge tone={row.status === 'paid' ? 'success' : 'warning'}>{row.status}</Badge>
				{:else}
					<span class="font-mono text-xs">{row.number}</span>
				{/if}
			{/snippet}
		</Table>
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-sm font-semibold tracking-wide text-ink-500 uppercase">EmptyState</h2>
		<EmptyState title="Каталог пуст" description="Товары появятся здесь, как только их заведут." />
		<EmptyState title="Корзина пуста" description="Загрузите модель или выберите товар.">
			{#snippet action()}
				<Button href="/">На главную</Button>
			{/snippet}
		</EmptyState>
	</section>
</div>
