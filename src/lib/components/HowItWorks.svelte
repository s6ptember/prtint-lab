<script lang="ts">
	import SectionHeading from './SectionHeading.svelte';

	const STEPS = [
		{
			number: '01',
			title: 'Загрузите STL',
			text: 'Перетащите файл в конфигуратор. Мы считаем объём и габариты и показываем модель в браузере.'
		},
		{
			number: '02',
			title: 'Выберите цвет и размер',
			text: 'Слайдер задаёт габарит по большей стороне. Цена пересчитывается при каждом изменении.'
		},
		{
			number: '03',
			title: 'Оплатите заказ',
			text: 'Оплата картой. После оплаты берём модель в печать и отправляем почтой.'
		}
	];
</script>

<section id="how" class="scroll-mt-20 bg-ink text-paper">
	<div class="wrap sec">
		<SectionHeading
			index="03"
			title="Как это работает"
			description="Три шага от файла до посылки. Каждый шаг виден в интерфейсе, скрытых доплат нет."
			tone="paper"
		/>

		<ol class="mt-12 grid gap-px overflow-hidden rounded-lg bg-paper/20 sm:grid-cols-3">
			{#each STEPS as step (step.number)}
				<li class="flex flex-col gap-3 bg-ink p-6">
					<span class="font-mono text-spec text-mint">{step.number}</span>
					<h3 class="text-h2">{step.title}</h3>
					<p class="text-small text-paper/70">{step.text}</p>
				</li>
			{/each}
		</ol>

		<div class="mt-12 text-mint/35"><div class="h-10 w-full layers"></div></div>
	</div>
</section>
