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

<div class="overflow-x-auto rounded-card ring-1 ring-ink-100 {className}">
	<table class="w-full border-collapse bg-white text-sm">
		<thead>
			<tr class="border-b border-ink-100 text-left text-ink-500">
				{#each columns as column (column.key)}
					<th class="px-4 py-3 font-medium {column.width ?? ''}">{column.label}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as row, index (index)}
				<tr class="border-b border-ink-50 last:border-0">
					{#each columns as column (column.key)}
						<td class="px-4 py-3 align-middle text-ink-800">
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
