/* Display formatters. All take an explicit timeZone so nothing silently falls
 * back to the machine's zone. */

/* '17:00' */
export function fmtTime(instant: Date, timeZone: string): string {
	return new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(instant);
}

/* 'Wednesday, October 14' from a 'YYYY-MM-DD' key. Uses UTC so the key's day never shifts. */
export function fmtDayHeading(dateKey: string): string {
	const [year, month, day] = dateKey.split('-').map(Number);
	return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }).format(
		new Date(Date.UTC(year, month - 1, day)),
	);
}

/* 'October 2026' */
export function fmtMonthHeading(year: number, monthIndex: number): string {
	return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(
		new Date(Date.UTC(year, monthIndex, 1)),
	);
}

/* '17:00 - 17:30, Wednesday, October 14, 2026' */
export function fmtMeetingRange(start: Date, durationMinutes: number, timeZone: string): string {
	const end = new Date(start.getTime() + durationMinutes * 60_000);
	const dayPart = new Intl.DateTimeFormat('en-US', {
		timeZone,
		weekday: 'long',
		month: 'long',
		day: 'numeric',
		year: 'numeric',
	}).format(start);
	return `${fmtTime(start, timeZone)} - ${fmtTime(end, timeZone)}, ${dayPart}`;
}
