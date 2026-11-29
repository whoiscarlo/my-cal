import { describe, expect, it } from 'vitest';
import { addDays, buildMonthGrid, isoWeekdayOf, shiftMonth } from './calendar';

describe('buildMonthGrid', () => {
	it('starts June 2026 on Monday with no blank cells', () => {
		const grid = buildMonthGrid(2026, 5);
		expect(grid[0]?.dateKey).toBe('2026-06-01');
		expect(grid).toHaveLength(30);
	});

	it('pads October 2026 with three blanks so the 1st lands on Thursday', () => {
		const grid = buildMonthGrid(2026, 9);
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

	it('shifts months across a year boundary both ways', () => {
		expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, monthIndex: 0 });
		expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, monthIndex: 11 });
	});
});
