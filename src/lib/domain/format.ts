import type { Cents } from '$lib/types';

const ORDER_NUMBER_PREFIX = 'PL-';
const ORDER_NUMBER_DIGITS = 6;

function normalizeSpaces(value: string): string {
	return value.replace(/[\u00a0\u202f]/g, ' ');
}

export function formatMoney(cents: Cents, currency: string): string {
	const formatter = new Intl.NumberFormat('ru-RU', {
		style: 'currency',
		currency: currency.toUpperCase(),
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});

	return normalizeSpaces(formatter.format(cents / 100));
}

export function formatMm(mm: number): string {
	const formatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

	return `${normalizeSpaces(formatter.format(mm))} мм`;
}

export function formatDimensions(x: number, y: number, z: number): string {
	const formatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
	const parts = [x, y, z].map((value) => normalizeSpaces(formatter.format(value)));

	return `${parts.join(' × ')} мм`;
}

export function formatOrderNumber(sequence: number): string {
	return `${ORDER_NUMBER_PREFIX}${String(sequence).padStart(ORDER_NUMBER_DIGITS, '0')}`;
}
