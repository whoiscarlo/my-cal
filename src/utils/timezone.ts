/* Timezone math with only the built-in Intl API. The host writes working hours
 * in their own zone; visitors see them in whichever zone they pick. */
import { parseDateKey, toDateKey } from '@/utils/calendar';

const FALLBACK_TIME_ZONE = 'UTC';

const getPartsInZone = (instant: Date, timeZone: string): Record<string, number> => {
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
};

// Milliseconds the zone is ahead of UTC at that instant (CEST = +2h).
const getZoneOffsetMs = (instant: Date, timeZone: string): number => {
	const parts = getPartsInZone(instant, timeZone);
	const asIfUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
	const wholeSeconds = instant.getTime() - instant.getMilliseconds();
	return asIfUtc - wholeSeconds;
};

/* '2026-10-12' + '17:00' in 'Europe/Berlin' -> the real UTC instant. Runs the
 * offset lookup twice so a slot right next to a DST switch still lands right. */
export const zonedTimeToInstant = (dateKey: string, time: string, timeZone: string): Date => {
	const { year, monthIndex, day } = parseDateKey(dateKey);
	const [hour, minute] = time.split(':').map(Number);
	const naiveUtc = Date.UTC(year, monthIndex, day, hour, minute);
	const firstOffset = getZoneOffsetMs(new Date(naiveUtc), timeZone);
	const firstGuess = new Date(naiveUtc - firstOffset);
	const settledOffset = getZoneOffsetMs(firstGuess, timeZone);
	return new Date(naiveUtc - settledOffset);
};

// The calendar date an instant falls on in a zone, 'YYYY-MM-DD'.
export const toDateKeyInZone = (instant: Date, timeZone: string): string => {
	const parts = getPartsInZone(instant, timeZone);
	return toDateKey(parts.year, parts.month - 1, parts.day);
};

export const detectTimeZone = (): string => {
	const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
	return detected ? detected : FALLBACK_TIME_ZONE;
};

export const isKnownTimeZone = (timeZone: string): boolean => {
	try {
		new Intl.DateTimeFormat('en-US', { timeZone });
		return true;
	} catch {
		return false;
	}
};

// 'Central European Summer Time'
export const getZoneLongName = (timeZone: string, now: Date): string => {
	const formatter = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'long' });
	const namePart = formatter.formatToParts(now).find((part) => part.type === 'timeZoneName');
	return namePart?.value ?? timeZone;
};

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

/* Zones offered in the picker: the visitor's own zone and the current choice on
 * top when they are not common ones, so picking UTC never loses the own zone. */
export const getZoneOptions = (ownZone: string, selectedZone: string): readonly string[] => {
	const extraZones = [ownZone, selectedZone].filter((zone) => !COMMON_TIME_ZONES.includes(zone));
	const uniqueExtras = [...new Set(extraZones)];
	return [...uniqueExtras, ...COMMON_TIME_ZONES];
};
