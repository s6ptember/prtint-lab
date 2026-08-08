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
		{ id: 1, name: 'Графит', hex: '#1C1C1A' },
		{ id: 2, name: 'Белый', hex: '#FFFFFF' },
		{ id: 3, name: 'Мятный', hex: '#8FD6C7' },
		{ id: 4, name: 'Песочный', hex: '#EFEEE8' }
	];

	const SELECT_OPTIONS = [
		{ value: 'pla', label: 'PLA' },
		{ value: 'petg', label: 'PETG' },
		{ value: 'resin', label: 'Смола' }
	];

	const TABLE_COLUMNS = [
		{ key: 'number', label: 'Заказ', width: 'w-40' },
		{ key: 'status', label: 'Статус' },
		{ key: 'total', label: 'Сумма' }
	];

	const TABLE_ROWS = [
		{ number: 'PL-000001', status: 'paid', total: 5400 },
		{ number: 'PL-000002', status: 'pending', total: 12900 }
	];

	let textValue = $state('Иван Петров');
	let emailValue = $state('ivan@');
	let textareaValue = $state('');
	let selectValue = $state('pla');
	let sizeValue = $state(120);
	let quantityValue = $state(3);
	let selectedColorId = $state(1);
	let modalOpen = $state(false);
	let droppedName = $state('');
</script>

<div class="wrap flex flex-col gap-12 sec">
	<header class="border-b border-line pb-8">
		<p class="eyebrow">Kitchen sink</p>
		<h1 class="mt-4 text-h1 md:text-6xl">Примитивы интерфейса</h1>
		<p class="mt-4 max-w-xl text-[15px] text-graphite">
			Все компоненты из раздела 12 во всех состояниях. Значения совпадают с брендбуком: кнопки 40 /
			44 / 56 px, поля 48 px, радиусы 4 / 8 / 12 / 20.
		</p>
	</header>

	<section class="flex flex-col gap-4">
		<p class="eyebrow">Кнопки</p>
		<Card>
			<div class="flex flex-wrap items-center gap-3">
				<Button>Загрузить модель</Button>
				<Button variant="ghost">Смотреть каталог</Button>
				<Button variant="danger">Удалить позицию</Button>
				<Button loading>Считаем объём</Button>
				<Button disabled>Выберите материал</Button>
			</div>
			<div class="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-6">
				<Button size="sm">Компактная</Button>
				<Button size="md">Обычная</Button>
				<Button size="lg">Крупная</Button>
				<Button size="sm" variant="ghost" href="/kitchen-sink">Ссылка</Button>
				<span class="ml-auto mono-spec">40 / 44 / 56 px</span>
			</div>
		</Card>
	</section>

	<section class="flex flex-col gap-4">
		<p class="eyebrow">Поля</p>
		<Card>
			<div class="grid gap-5 md:grid-cols-2">
				<Field label="Имя получателя" hint="Печатаем на этикетке заказа" for="ks-name">
					<Input id="ks-name" name="name" bind:value={textValue} placeholder="Как подписать" />
				</Field>
				<Field label="Почта" error="Адрес не дописан — нужен домен после «@»" for="ks-email">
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
				<Field label="Недоступное поле" for="ks-disabled">
					<Input id="ks-disabled" disabled placeholder="Недоступно" />
				</Field>
				<Field label="Комментарий к заказу" class="md:col-span-2" for="ks-comment">
					<Textarea id="ks-comment" name="comment" rows={3} bind:value={textareaValue} />
				</Field>
			</div>
			<p class="mt-5 border-t border-line pt-5 mono-spec">
				{textValue} · {emailValue || '—'} · {selectValue} · {textareaValue || '—'}
			</p>
		</Card>
	</section>

	<section class="flex flex-col gap-4">
		<p class="eyebrow">Карточки, метки, сообщения</p>
		<div class="grid gap-6 md:grid-cols-2">
			<Card padding="sm">
				<p class="text-[15px] font-medium">Карточка, отступ 20 px</p>
				<p class="mt-2 mono-spec">rounded-lg · border-line · без тени</p>
			</Card>
			<Card>
				<div class="flex flex-wrap gap-2">
					<Badge>Черновик</Badge>
					<Badge tone="success">Оплачен</Badge>
					<Badge tone="warning">Ждёт оплату</Badge>
					<Badge tone="danger">Отменён</Badge>
				</div>
			</Card>
		</div>
		<div class="grid gap-4 md:grid-cols-2">
			<Alert title="Модель выше 100 мм">Печатаем по частям и склеиваем. Это уже в цене.</Alert>
			<Alert tone="success" title="Заказ оплачен">Печать начнём сегодня.</Alert>
			<Alert tone="warning" title="Ждём оплату">Статус обновится автоматически.</Alert>
			<Alert tone="danger" title="Файл не открылся">
				Принимаем только STL. Экспортируйте модель заново и загрузите ещё раз.
			</Alert>
		</div>
	</section>

	<section class="flex flex-col gap-4">
		<p class="eyebrow">Конфигуратор</p>
		<Card>
			<p class="text-[15px] font-medium">Цвет</p>
			<div class="mt-3 flex flex-wrap gap-2">
				{#each COLORS as color (color.id)}
					<ColorSwatch
						{color}
						selected={color.id === selectedColorId}
						onselect={(picked) => (selectedColorId = picked.id)}
					/>
				{/each}
			</div>

			<div class="mt-6 border-t border-line pt-6">
				<p class="text-[15px] font-medium">Размер по большей стороне</p>
				<RangeInput class="mt-3 max-w-md" bind:value={sizeValue} min={20} max={250} suffix=" мм" />
			</div>

			<div class="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
				<p class="text-[15px] font-medium">Количество</p>
				<QuantityStepper bind:value={quantityValue} />
			</div>

			<div class="mt-6 flex flex-wrap items-baseline gap-6 border-t border-line pt-6">
				<Price cents={1290} currency="usd" size="sm" />
				<Price cents={12900} currency="usd" />
				<Price cents={129000} currency="usd" size="lg" />
				<Price cents={129000} currency="usd" size="lg" muted />
			</div>
		</Card>
	</section>

	<section class="flex flex-col gap-4">
		<p class="eyebrow">Загрузка модели</p>
		<Dropzone
			accept=".stl"
			maxBytes={52428800}
			onfile={(file) => (droppedName = `${file.name} · ${file.size} байт`)}
		/>
		{#if droppedName}
			<p class="mono-spec">{droppedName}</p>
		{/if}
	</section>

	<section class="flex flex-col gap-4">
		<p class="eyebrow">Индикатор и модалка</p>
		<Card>
			<div class="flex flex-wrap items-center gap-6 text-graphite">
				<Spinner size="sm" />
				<Spinner />
				<Spinner size="lg" />
				<Button variant="ghost" onclick={() => (modalOpen = true)}>Открыть модалку</Button>
			</div>
		</Card>
		<Modal bind:open={modalOpen} title="Проверьте размер до печати">
			<p class="text-[15px] text-graphite">Закрывается по Esc, по кнопке и по клику вне окна.</p>
		</Modal>
	</section>

	<section class="flex flex-col gap-4">
		<p class="eyebrow">Таблица</p>
		<Table columns={TABLE_COLUMNS} rows={TABLE_ROWS} />
		<Table columns={TABLE_COLUMNS} rows={TABLE_ROWS}>
			{#snippet cell({ row, column })}
				{#if column.key === 'total'}
					<Price cents={Number(row.total)} currency="usd" size="sm" />
				{:else if column.key === 'status'}
					<Badge tone={row.status === 'paid' ? 'success' : 'warning'}>
						{row.status === 'paid' ? 'Оплачен' : 'Ждёт оплату'}
					</Badge>
				{:else}
					<span class="font-mono text-spec text-ink">{row.number}</span>
				{/if}
			{/snippet}
		</Table>
	</section>

	<section class="flex flex-col gap-4">
		<p class="eyebrow">Пустые состояния</p>
		<div class="grid gap-6 md:grid-cols-2">
			<EmptyState
				title="Каталог пока пуст"
				description="Готовые модели появятся здесь, как только их заведут."
			/>
			<EmptyState
				title="В корзине пусто"
				description="Загрузите свою модель или выберите готовую из каталога."
			>
				{#snippet action()}
					<Button size="sm" href="/">Загрузить модель</Button>
				{/snippet}
			</EmptyState>
		</div>
	</section>
</div>
