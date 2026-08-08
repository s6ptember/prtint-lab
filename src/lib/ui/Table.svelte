<script lang="ts" generics="Row extends Record<string, unknown>">
	import type { Snippet } from 'svelte';

	type Column = { key: string; label: string; width?: string };

	type Props = {
		columns: Column[];
		rows: Row[];
		cell?: Snippet<[{ row: Row; column: Column }]>;
		class?: string;
	};

	let { columns, rows, cell, class: className = '' }: Props = $props();

	function text(value: unknown): string {
		return value === null || value === undefined ? '' : String(value);
	}
</script>

<div class="overflow-x-auto rounded-lg border border-line {className}">
	<table class="w-full border-collapse bg-paper text-left">
		<thead>
			<tr class="border-b border-line bg-surface">
				{#each columns as column (column.key)}
					<th class="p-4 eyebrow font-normal {column.width ?? ''}">{column.label}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as row, index (index)}
				<tr class="border-b border-line last:border-0">
					{#each columns as column (column.key)}
						<td class="p-4 align-middle text-small text-ink">
							{#if cell}
								{@render cell({ row, column })}
							{:else}
								{text(row[column.key])}
							{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>
