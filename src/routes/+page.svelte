<script lang="ts">
	import Catalog from '$lib/components/Catalog.svelte';
	import Configurator from '$lib/components/Configurator.svelte';
	import Hero from '$lib/components/Hero.svelte';
	import HowItWorks from '$lib/components/HowItWorks.svelte';
	import type { PageData } from './$types';

	type Props = { data: PageData };

	let { data }: Props = $props();
</script>

<svelte:head>
	<title>PrintLab — 3D-печать по вашей модели</title>
	<meta
		name="description"
		content="Загрузите STL, выберите цвет и размер, получите напечатанную вещь почтой."
	/>
</svelte:head>

<Hero glbUrl={data.heroGlbUrl} />
<Configurator
	colors={data.colors}
	currency={data.currency}
	pricing={data.pricing}
	maxUploadBytes={data.maxUploadBytes}
/>
<Catalog products={data.products} currency={data.currency} colors={data.colors} />
<HowItWorks />
