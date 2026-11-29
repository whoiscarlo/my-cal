import { describe, expect, it } from 'vitest';
import { addDays, buildMonthGrid, clampMonth, isMonthBefore, isoWeekdayOf, shiftMonth, toMonthRef } from './calendar';

describe('buildMonthGrid', () => {
	it('starts June 2026 on Monday with no blank cells', () => {
		const grid = buildMonthGrid({ year: 2026, monthIndex: 5 });
		expect(grid[0]?.dateKey).toBe('2026-06-01');
		expect(grid).toHaveLength(30);
	});

	it('pads October 2026 with three blanks so the 1st lands on Thursday', () => {
		const grid = buildMonthGrid({ year: 2026, monthIndex: 9 });
		expect(grid.slice(0, 3)).toEqual([null, null, null]);
		expect(grid[3]).toMatchObject({ dateKey: '2026-10-01', isoWeekday: 4 });
	});
});

describe('date helpers', () => {
	it('numbers Sunday as 7', () => {
		expect(isoWeekdayOf('2026-10-11')).toBe(7);
	});

	it('adds days across a month boundary', () => {
		expect(addDays('2026-10-30', 3)).toBe('2026-11-02');
	});

	it('turns a date key into its month', () => {
		expect(toMonthRef('2026-12-31')).toEqual({ year: 2026, monthIndex: 11 });
	});
});

describe('month navigation', () => {
	const NOVEMBER = { year: 2026, monthIndex: 10 };
	const DECEMBER = { year: 2026, monthIndex: 11 };
	const JANUARY = { year: 2027, monthIndex: 0 };

	it('shifts months across a year boundary both ways', () => {
		expect(shiftMonth(DECEMBER, 1)).toEqual(JANUARY);
		expect(shiftMonth(JANUARY, -1)).toEqual(DECEMBER);
	});

	// The booking page allows Back only when the shown month is after the first month, and Next only before the last.
	it('orders months across a year boundary', () => {
		expect(isMonthBefore(DECEMBER, JANUARY)).toBe(true);
		expect(isMonthBefore(JANUARY, DECEMBER)).toBe(false);
	});

	it('does not count a month as before itself', () => {
		expect(isMonthBefore(NOVEMBER, NOVEMBER)).toBe(false);
	});

	it('pins a month inside the open range', () => {
		expect(clampMonth(NOVEMBER, DECEMBER, JANUARY)).toEqual(DECEMBER);
		expect(clampMonth(DECEMBER, DECEMBER, JANUARY)).toEqual(DECEMBER);
		expect(clampMonth(shiftMonth(JANUARY, 1), NOVEMBER, JANUARY)).toEqual(JANUARY);
	});
});
