<script lang="ts">
	type Props = {
		index: string;
		title: string;
		description: string;
		tone?: 'ink' | 'paper';
	};

	let { index, title, description, tone = 'ink' }: Props = $props();
</script>

<div
	class="grid gap-6 border-t pt-8 md:grid-cols-[1fr_auto] md:items-start md:gap-10 {tone === 'paper'
		? 'border-paper/20'
		: 'border-line'}"
>
	<div>
		<h2 class="text-h1 md:text-6xl">{title}</h2>
		<p class="mt-4 max-w-xl text-[15px] {tone === 'paper' ? 'text-paper/70' : 'text-graphite'}">
			{description}
		</p>
	</div>
	<p class="eyebrow md:text-right {tone === 'paper' ? 'text-paper/50' : ''}">{index}</p>
</div>
