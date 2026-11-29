/* One bookable meeting type, the thing a visitor lands on. Kept as plain data so
 * the booking page and the confirm page can share it without a wrapper class. */
export interface EventType {
	slug: string;
	brandName: string;
	hostName: string;
	hostInitials: string;
	title: string;
	durationMinutes: number;
	description: string;
	/* IANA zone the host's working hours are written in, e.g. 'Europe/Berlin'. */
	hostTimeZone: string;
	/* 1 = Monday ... 7 = Sunday (ISO weekday numbering). */
	workingWeekdays: readonly number[];
	/* Start times in the host's own zone, 'HH:mm', 24-hour. */
	dailySlotStarts: readonly string[];
	/* How many days ahead a visitor may book. */
	bookingWindowDays: number;
	/* Shortest warning the host accepts. A slot starting sooner than this from
	 * now is hidden, so nobody books a call that starts in five minutes. */
	minimumNoticeHours: number;
}
