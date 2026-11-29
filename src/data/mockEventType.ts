import type { EventType } from '@/models/eventType';

/* Demo data for the single event this app books. Swap for an API call once a
 * backend exists. */
export const MOCK_EVENT_TYPE: EventType = {
	slug: '30min',
	brandName: 'Coaching with Ava',
	hostName: 'Ava Sterling',
	hostInitials: 'AS',
	title: '30-minute consultation',
	durationMinutes: 30,
	description: 'A focused call to help you gain clarity and momentum.',
	hostTimeZone: 'Europe/Berlin',
	workingWeekdays: [1, 2, 3, 4, 5],
	dailySlotStarts: ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30'],
	bookingWindowDays: 45,
	minimumNoticeHours: 4,
};
