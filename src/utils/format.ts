/* Display formatters. All take an explicit timeZone so nothing silently falls
 * back to the machine's zone. */
import { dateKeyToUtcDate, toDateKey, type MonthRef } from '@/utils/calendar';
import { getZoneLongName } from '@/utils/timezone';

const MS_PER_MINUTE = 60_000;

// '17:00'
export const fmtTime = (instant: Date, timeZone: string): string => {
	const formatter = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
	return formatter.format(instant);
};

// 'Wednesday, October 14' from a 'YYYY-MM-DD' key. Uses UTC so the key's day never shifts.
export const fmtDayHeading = (dateKey: string): string => {
	const formatter = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' });
	const utcDate = dateKeyToUtcDate(dateKey);
	return formatter.format(utcDate);
};

// 'October 2026'
export const fmtMonthHeading = (month: MonthRef): string => {
	const formatter = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' });
	const firstKey = toDateKey(month.year, month.monthIndex, 1);
	const firstOfMonth = dateKeyToUtcDate(firstKey);
	return formatter.format(firstOfMonth);
};

// 'Central European Standard Time (15:52)'
export const fmtZoneLabel = (timeZone: string, now: Date): string => {
	const zoneName = getZoneLongName(timeZone, now);
	const clock = fmtTime(now, timeZone);
	return `${zoneName} (${clock})`;
};

// '17:00 - 17:30, Wednesday, October 14, 2026'
export const fmtMeetingRange = (start: Date, durationMinutes: number, timeZone: string): string => {
	const end = new Date(start.getTime() + durationMinutes * MS_PER_MINUTE);
	const dayFormatter = new Intl.DateTimeFormat('en-US', {
		timeZone,
		weekday: 'long',
		month: 'long',
		day: 'numeric',
		year: 'numeric',
	});
	const dayPart = dayFormatter.format(start);
	return `${fmtTime(start, timeZone)} - ${fmtTime(end, timeZone)}, ${dayPart}`;
};
