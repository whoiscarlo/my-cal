import type { EventType } from '@/models/eventType';
import { addDays, isoWeekdayOf } from '@/utils/calendar';
import { zonedTimeToInstant } from '@/utils/timezone';

/* Is this calendar date open for booking at all? Drives which day circles
 * turn blue and clickable. `todayKey` is today in the host's zone. */
export function isDateBookable(event: EventType, dateKey: string, todayKey: string): boolean {
	const lastBookableKey = addDays(todayKey, event.bookingWindowDays);
	if (dateKey < todayKey || dateKey > lastBookableKey) return false;
	return event.workingWeekdays.includes(isoWeekdayOf(dateKey));
}

const MS_PER_HOUR = 60 * 60 * 1000;

/* Real instants for the slots on a date, dropping any that start before the
 * notice cutoff. A slot starting exactly at the cutoff is still offered. */
export function slotsForDate(event: EventType, dateKey: string, now: Date): Date[] {
	const noticeHours = Math.max(0, event.minimumNoticeHours);
	const earliestStart = now.getTime() + noticeHours * MS_PER_HOUR;
	return event.dailySlotStarts
		.map((time) => zonedTimeToInstant(dateKey, time, event.hostTimeZone))
		.filter((instant) => instant.getTime() >= earliestStart);
}
