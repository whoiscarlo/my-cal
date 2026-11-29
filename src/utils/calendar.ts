/* Pure date helpers for the month grid. Every date here is a "calendar date"
 * written as 'YYYY-MM-DD' so comparisons are plain string compares and no
 * timezone can shift a day by accident. */

export interface CalendarCell {
	dateKey: string;
	dayOfMonth: number;
	/* 1 = Monday ... 7 = Sunday */
	isoWeekday: number;
}

export const WEEKDAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

function pad(value: number): string {
	return String(value).padStart(2, '0');
}

export function toDateKey(year: number, monthIndex: number, day: number): string {
	return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

export function parseDateKey(dateKey: string): { year: number; monthIndex: number; day: number } {
	const [year, month, day] = dateKey.split('-').map(Number);
	return { year, monthIndex: month - 1, day };
}

/* ISO weekday for a calendar date, independent of the machine's timezone. */
export function isoWeekdayOf(dateKey: string): number {
	const { year, monthIndex, day } = parseDateKey(dateKey);
	const sundayZero = new Date(Date.UTC(year, monthIndex, day)).getUTCDay();
	return sundayZero === 0 ? 7 : sundayZero;
}

export function addDays(dateKey: string, days: number): string {
	const { year, monthIndex, day } = parseDateKey(dateKey);
	const shifted = new Date(Date.UTC(year, monthIndex, day + days));
	return toDateKey(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
}

/* Monday-first grid for one month. `null` cells pad the first row so day 1
 * lands under the right weekday column. Trailing cells are not padded. */
export function buildMonthGrid(year: number, monthIndex: number): (CalendarCell | null)[] {
	const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
	const firstWeekday = isoWeekdayOf(toDateKey(year, monthIndex, 1));
	const leadingBlanks: null[] = Array.from({ length: firstWeekday - 1 }, () => null);
	const days: CalendarCell[] = Array.from({ length: daysInMonth }, (_, offset) => {
		const dateKey = toDateKey(year, monthIndex, offset + 1);
		return { dateKey, dayOfMonth: offset + 1, isoWeekday: isoWeekdayOf(dateKey) };
	});
	return [...leadingBlanks, ...days];
}

export function shiftMonth(
	year: number,
	monthIndex: number,
	delta: number,
): { year: number; monthIndex: number } {
	const total = year * 12 + monthIndex + delta;
	return { year: Math.floor(total / 12), monthIndex: ((total % 12) + 12) % 12 };
}
