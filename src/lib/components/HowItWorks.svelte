<script lang="ts">
	const STEPS = [
		{
			number: '01',
			title: 'Загрузите STL',
			text: 'Перетащите файл в конфигуратор. Мы посчитаем объём и покажем модель в браузере.'
		},
		{
			number: '02',
			title: 'Выберите цвет и размер',
			text: 'Слайдер задаёт габарит по большей стороне. Цена пересчитывается сразу.'
		},
		{
			number: '03',
			title: 'Оплатите заказ',
			text: 'Оплата картой через Stripe. После оплаты берём модель в печать и отправляем почтой.'
		}
	];
</script>

<section id="how" class="border-y border-ink-100 bg-white">
	<div class="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
		<h2 class="mb-8 text-3xl font-semibold tracking-tight text-ink-900">Как это работает</h2>

		<ol class="grid gap-8 sm:grid-cols-3">
			{#each STEPS as step (step.number)}
				<li class="flex flex-col gap-2">
					<span class="text-sm font-semibold text-accent-500">{step.number}</span>
					<h3 class="text-lg font-semibold text-ink-900">{step.title}</h3>
					<p class="text-sm text-ink-600">{step.text}</p>
				</li>
			{/each}
		</ol>
	</div>
</section>
