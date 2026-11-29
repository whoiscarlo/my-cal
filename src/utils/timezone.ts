/* Timezone math with only the built-in Intl API. The host writes working hours
 * in their own zone; visitors see them in whichever zone they pick. */

function partsInZone(instant: Date, timeZone: string): Record<string, number> {
	const formatter = new Intl.DateTimeFormat('en-US', {
		timeZone,
		hourCycle: 'h23',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
	});
	const entries = formatter
		.formatToParts(instant)
		.filter((part) => part.type !== 'literal')
		.map((part) => [part.type, Number(part.value)] as const);
	return Object.fromEntries(entries);
}

/* Milliseconds the zone is ahead of UTC at that instant (CEST = +2h). */
function zoneOffsetMs(instant: Date, timeZone: string): number {
	const parts = partsInZone(instant, timeZone);
	const asIfUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
	return asIfUtc - (instant.getTime() - instant.getMilliseconds());
}

/* '2026-10-12' + '17:00' in 'Europe/Berlin' -> the real UTC instant. Runs the
 * offset lookup twice so a slot right next to a DST switch still lands right. */
export function zonedTimeToInstant(dateKey: string, time: string, timeZone: string): Date {
	const [year, month, day] = dateKey.split('-').map(Number);
	const [hour, minute] = time.split(':').map(Number);
	const naiveUtc = Date.UTC(year, month - 1, day, hour, minute);
	const firstGuess = naiveUtc - zoneOffsetMs(new Date(naiveUtc), timeZone);
	return new Date(naiveUtc - zoneOffsetMs(new Date(firstGuess), timeZone));
}

/* Today's calendar date as seen in a zone, 'YYYY-MM-DD'. */
export function todayKeyInZone(now: Date, timeZone: string): string {
	const parts = partsInZone(now, timeZone);
	const pad = (value: number) => String(value).padStart(2, '0');
	return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function detectTimeZone(): string {
	return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

/* 'Central European Summer Time' */
export function zoneLongName(timeZone: string, now: Date): string {
	const namePart = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'long' })
		.formatToParts(now)
		.find((part) => part.type === 'timeZoneName');
	return namePart?.value ?? timeZone;
}

/* Zones offered in the picker. The visitor's own zone is added on top if missing. */
export const COMMON_TIME_ZONES: readonly string[] = [
	'America/Los_Angeles',
	'America/Denver',
	'America/Chicago',
	'America/New_York',
	'America/Sao_Paulo',
	'Europe/London',
	'Europe/Berlin',
	'Europe/Athens',
	'Africa/Lagos',
	'Asia/Dubai',
	'Asia/Kolkata',
	'Asia/Singapore',
	'Asia/Tokyo',
	'Australia/Sydney',
	'UTC',
];
