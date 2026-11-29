import type { EventType } from '@/models/eventType';
import { addDays, isoWeekdayOf } from '@/utils/calendar';
import { todayKeyInZone, zonedTimeToInstant } from '@/utils/timezone';

const MS_PER_HOUR = 60 * 60 * 1000;

/* Is this calendar date open for booking at all? `todayKey` is today in the
 * host's zone. Says nothing about whether any slot is still left on it. */
export const isDateBookable = (event: EventType, dateKey: string, todayKey: string): boolean => {
	const lastBookableKey = addDays(todayKey, event.bookingWindowDays);
	if (dateKey < todayKey || dateKey > lastBookableKey) return false;
	return event.workingWeekdays.includes(isoWeekdayOf(dateKey));
};

/* Real instants for the slots on a date, dropping any that start before the
 * notice cutoff. A slot starting exactly at the cutoff is still offered. */
export const slotsForDate = (event: EventType, dateKey: string, now: Date): Date[] => {
	const noticeHours = Math.max(0, event.minimumNoticeHours);
	const earliestStart = now.getTime() + noticeHours * MS_PER_HOUR;
	return event.dailySlotStarts
		.map((time) => zonedTimeToInstant(dateKey, time, event.hostTimeZone))
		.filter((instant) => instant.getTime() >= earliestStart);
};

/* Every date in the booking window a visitor can click: a working day that
 * still has at least one slot after the notice cutoff. */
export const getBookableDateKeys = (event: EventType, now: Date): ReadonlySet<string> => {
	const todayKey = todayKeyInZone(now, event.hostTimeZone);
	const windowKeys = Array.from({ length: event.bookingWindowDays + 1 }, (_unused, offset) => addDays(todayKey, offset));
	const workingKeys = windowKeys.filter((dateKey) => event.workingWeekdays.includes(isoWeekdayOf(dateKey)));
	const keysWithSlots = workingKeys.filter((dateKey) => slotsForDate(event, dateKey, now).length > 0);
	return new Set(keysWithSlots);
};

/* Is this exact start time one the host offers right now? The confirm page
 * reads the time from the URL, so an old or edited link must be checked here. */
export const isOfferedSlot = (event: EventType, start: Date, now: Date): boolean => {
	const dateKey = todayKeyInZone(start, event.hostTimeZone);
	const todayKey = todayKeyInZone(now, event.hostTimeZone);
	if (!isDateBookable(event, dateKey, todayKey)) return false;
	return slotsForDate(event, dateKey, now).some((slot) => slot.getTime() === start.getTime());
};
