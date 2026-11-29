import type { EventType } from '@/models/eventType';
import { addDays, isoWeekdayOf } from '@/utils/calendar';
import { toDateKeyInZone, zonedTimeToInstant } from '@/utils/timezone';

const MS_PER_HOUR = 60 * 60 * 1000;

/* The one rule for "is this calendar date open at all": inside the booking
 * window and on a working day. `todayKey` is today in the host's zone. Says
 * nothing about whether any slot is still left on it. */
export const isDateBookable = (event: EventType, dateKey: string, todayKey: string): boolean => {
	const lastBookableKey = addDays(todayKey, event.bookingWindowDays);
	if (dateKey < todayKey || dateKey > lastBookableKey) return false;
	return event.workingWeekdays.includes(isoWeekdayOf(dateKey));
};

// Every slot the host works on a date, before any notice cutoff.
export const getDaySlots = (event: EventType, dateKey: string): Date[] => {
	return event.dailySlotStarts.map((time) => zonedTimeToInstant(dateKey, time, event.hostTimeZone));
};

// True while the slot still gives enough notice. A slot starting exactly at the cutoff still counts.
const givesEnoughNotice = (event: EventType, slot: Date, now: Date): boolean => {
	const noticeHours = Math.max(0, event.minimumNoticeHours);
	const earliestStart = now.getTime() + noticeHours * MS_PER_HOUR;
	return slot.getTime() >= earliestStart;
};

/* The one rule for "which of these slots can still be booked". Takes the slots
 * rather than a date so the booking page can keep the same Date objects. */
export const keepOfferedSlots = (event: EventType, slots: Date[], now: Date): Date[] => {
	return slots.filter((slot) => givesEnoughNotice(event, slot, now));
};

export const slotsForDate = (event: EventType, dateKey: string, now: Date): Date[] => {
	const daySlots = getDaySlots(event, dateKey);
	return keepOfferedSlots(event, daySlots, now);
};

// Every date a visitor can click: open for booking, with at least one slot after the cutoff.
export const getBookableDateKeys = (event: EventType, now: Date): ReadonlySet<string> => {
	const todayKey = toDateKeyInZone(now, event.hostTimeZone);
	const windowKeys = Array.from({ length: event.bookingWindowDays + 1 }, (_unused, offset) => addDays(todayKey, offset));
	const openKeys = windowKeys.filter((dateKey) => isDateBookable(event, dateKey, todayKey));
	const keysWithSlots = openKeys.filter((dateKey) => slotsForDate(event, dateKey, now).length > 0);
	return new Set(keysWithSlots);
};

/* Is this exact start time one the host offers right now? Pages call it again
 * just before acting, because a slot can pass its cutoff while a tab is open. */
export const isOfferedSlot = (event: EventType, start: Date, now: Date): boolean => {
	const dateKey = toDateKeyInZone(start, event.hostTimeZone);
	const todayKey = toDateKeyInZone(now, event.hostTimeZone);
	if (!isDateBookable(event, dateKey, todayKey)) return false;
	return slotsForDate(event, dateKey, now).some((slot) => slot.getTime() === start.getTime());
};
