import { describe, expect, it } from 'vitest';
import {
	formatDimensions,
	formatMm,
	formatMoney,
	formatOrderNumber
} from '../src/lib/domain/format.ts';

describe('formatMoney', () => {
	it('печатает центы как дробную часть выбранной валюты', () => {
		expect(formatMoney(12345, 'usd')).toBe('123,45 $');
		expect(formatMoney(500, 'eur')).toBe('5,00 €');
	});

	it('не теряет копейки на маленьких и нулевых суммах', () => {
		expect(formatMoney(0, 'usd')).toBe('0,00 $');
		expect(formatMoney(1, 'usd')).toBe('0,01 $');
		expect(formatMoney(10, 'usd')).toBe('0,10 $');
	});

	it('всегда показывает ровно два знака после запятой', () => {
		for (const cents of [1, 99, 100, 4999, 123456789]) {
			expect(formatMoney(cents, 'usd')).toMatch(/,\d{2} \$$/);
		}
	});

	it('разделяет тысячи обычным пробелом, а не неразрывным', () => {
		const formatted = formatMoney(123456789, 'usd');

		expect(formatted).toBe('1 234 567,89 $');
		expect(formatted).not.toMatch(/[\u00a0\u202f]/);
	});

	it('принимает код валюты в любом регистре', () => {
		expect(formatMoney(1000, 'USD')).toBe(formatMoney(1000, 'usd'));
	});
});

describe('formatMm', () => {
	it('печатает целые миллиметры без дробной части', () => {
		expect(formatMm(20)).toBe('20 мм');
		expect(formatMm(250)).toBe('250 мм');
	});

	it('округляет дробные миллиметры до одного знака', () => {
		expect(formatMm(20.55)).toBe('20,6 мм');
		expect(formatMm(19.94)).toBe('19,9 мм');
	});

	it('не оставляет неразрывных пробелов', () => {
		expect(formatMm(1234.5)).toBe('1 234,5 мм');
	});
});

describe('formatDimensions', () => {
	it('собирает габариты в одну подпись с единицей в конце', () => {
		expect(formatDimensions(20, 30, 40)).toBe('20 × 30 × 40 мм');
	});

	it('округляет каждую ось до одного знака', () => {
		expect(formatDimensions(19.96, 30.02, 41.25)).toBe('20 × 30 × 41,3 мм');
	});
});

describe('formatOrderNumber', () => {
	it('дополняет номер нулями до шести знаков', () => {
		expect(formatOrderNumber(1)).toBe('PL-000001');
		expect(formatOrderNumber(123)).toBe('PL-000123');
	});

	it('не режет номера длиннее шести знаков', () => {
		expect(formatOrderNumber(1234567)).toBe('PL-1234567');
	});
});
