/* Pure date helpers. Every date here is a "calendar date" written as
 * 'YYYY-MM-DD' so comparisons are plain string compares and no timezone can
 * shift a day by accident. This file is the only one that builds or splits
 * that string. */

export interface MonthRef {
	year: number;
	monthIndex: number;
}

interface DateParts extends MonthRef {
	day: number;
}

export interface CalendarCell {
	dateKey: string;
	dayOfMonth: number;
	// 1 = Monday ... 7 = Sunday
	isoWeekday: number;
}

export const WEEKDAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

const MONTHS_PER_YEAR = 12;

const padTwo = (value: number): string => {
	return String(value).padStart(2, '0');
};

export const toDateKey = (year: number, monthIndex: number, day: number): string => {
	return `${year}-${padTwo(monthIndex + 1)}-${padTwo(day)}`;
};

export const parseDateKey = (dateKey: string): DateParts => {
	const [year, month, day] = dateKey.split('-').map(Number);
	return { year, monthIndex: month - 1, day };
};

// Midnight UTC on that calendar date, for Intl formatting with timeZone 'UTC'.
export const dateKeyToUtcDate = (dateKey: string): Date => {
	const { year, monthIndex, day } = parseDateKey(dateKey);
	return new Date(Date.UTC(year, monthIndex, day));
};

export const toMonthRef = (dateKey: string): MonthRef => {
	const { year, monthIndex } = parseDateKey(dateKey);
	return { year, monthIndex };
};

// ISO weekday for a calendar date, independent of the machine's timezone.
export const isoWeekdayOf = (dateKey: string): number => {
	const sundayZero = dateKeyToUtcDate(dateKey).getUTCDay();
	return sundayZero === 0 ? 7 : sundayZero;
};

export const addDays = (dateKey: string, days: number): string => {
	const { year, monthIndex, day } = parseDateKey(dateKey);
	const shifted = new Date(Date.UTC(year, monthIndex, day + days));
	return toDateKey(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
};

/* Monday-first grid for one month. `null` cells pad the first row so day 1
 * lands under the right weekday column. Trailing cells are not padded. */
export const buildMonthGrid = (month: MonthRef): (CalendarCell | null)[] => {
	const lastOfMonth = new Date(Date.UTC(month.year, month.monthIndex + 1, 0));
	const daysInMonth = lastOfMonth.getUTCDate();
	const firstKey = toDateKey(month.year, month.monthIndex, 1);
	const leadingBlanks: null[] = Array.from({ length: isoWeekdayOf(firstKey) - 1 }, () => null);
	const days: CalendarCell[] = Array.from({ length: daysInMonth }, (_unused, offset) => {
		const dateKey = toDateKey(month.year, month.monthIndex, offset + 1);
		return { dateKey, dayOfMonth: offset + 1, isoWeekday: isoWeekdayOf(dateKey) };
	});
	return [...leadingBlanks, ...days];
};

// A single number per month, so two months compare with < and >.
const toMonthOrdinal = (month: MonthRef): number => {
	return month.year * MONTHS_PER_YEAR + month.monthIndex;
};

// How many months `later` is after `earlier`; negative when it is before.
export const isMonthBefore = (earlier: MonthRef, later: MonthRef): boolean => {
	return toMonthOrdinal(earlier) < toMonthOrdinal(later);
};

// Pins a month inside [earliest, latest], so a view left on a closed month moves to the nearest open one.
export const clampMonth = (month: MonthRef, earliest: MonthRef, latest: MonthRef): MonthRef => {
	if (isMonthBefore(month, earliest)) return earliest;
	if (isMonthBefore(latest, month)) return latest;
	return month;
};

export const shiftMonth = (month: MonthRef, delta: number): MonthRef => {
	const total = toMonthOrdinal(month) + delta;
	const monthIndex = ((total % MONTHS_PER_YEAR) + MONTHS_PER_YEAR) % MONTHS_PER_YEAR;
	return { year: Math.floor(total / MONTHS_PER_YEAR), monthIndex };
};
