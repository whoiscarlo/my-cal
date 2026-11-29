import { describe, expect, it } from 'vitest';
import { MOCK_EVENT_TYPE } from '@/data/mockEventType';
import { getBookableDateKeys, isDateBookable, isOfferedSlot, slotsForDate } from './availability';

const TODAY = '2026-10-09';

describe('isDateBookable', () => {
	it('allows a future weekday inside the window', () => {
		expect(isDateBookable(MOCK_EVENT_TYPE, '2026-10-12', TODAY)).toBe(true);
	});

	it('blocks weekends, past days, and days past the window', () => {
		expect(isDateBookable(MOCK_EVENT_TYPE, '2026-10-10', TODAY)).toBe(false);
		expect(isDateBookable(MOCK_EVENT_TYPE, '2026-10-08', TODAY)).toBe(false);
		expect(isDateBookable(MOCK_EVENT_TYPE, '2026-12-31', TODAY)).toBe(false);
	});
});

const NO_NOTICE = { ...MOCK_EVENT_TYPE, minimumNoticeHours: 0 };

describe('slotsForDate', () => {
	it('drops slots that already started', () => {
		const lateAfternoon = new Date('2026-10-09T16:10:00Z'); // 18:10 in Berlin
		const remaining = slotsForDate(NO_NOTICE, TODAY, lateAfternoon);
		expect(remaining.map((slot) => slot.toISOString())).toEqual([
			'2026-10-09T16:30:00.000Z',
			'2026-10-09T17:00:00.000Z',
			'2026-10-09T17:30:00.000Z',
		]);
	});
});

describe('minimum notice', () => {
	const FOUR_HOURS = { ...MOCK_EVENT_TYPE, minimumNoticeHours: 4 };

	it('hides slots that start sooner than the notice period', () => {
		const lunchtime = new Date('2026-10-09T11:00:00Z'); // 13:00 in Berlin, so 17:00 is the first allowed
		const remaining = slotsForDate(FOUR_HOURS, TODAY, lunchtime);
		expect(remaining[0].toISOString()).toBe('2026-10-09T15:00:00.000Z');
		expect(remaining).toHaveLength(6);
	});

	it('keeps a slot that starts exactly at the notice cutoff', () => {
		const cutoff = new Date('2026-10-09T11:30:00Z'); // 13:30, exactly 4h before 17:30
		const remaining = slotsForDate(FOUR_HOURS, TODAY, cutoff);
		expect(remaining[0].toISOString()).toBe('2026-10-09T15:30:00.000Z');
	});

	it('pushes the notice into the next day', () => {
		const lateEvening = new Date('2026-10-11T22:00:00Z'); // Mon 00:00 Berlin
		const longNotice = { ...MOCK_EVENT_TYPE, minimumNoticeHours: 18 }; // earliest is Mon 18:00
		const remaining = slotsForDate(longNotice, '2026-10-12', lateEvening);
		expect(remaining[0].toISOString()).toBe('2026-10-12T16:00:00.000Z');
	});
});

describe('getBookableDateKeys', () => {
	it('leaves out today once every slot is inside the notice period', () => {
		const lateAfternoon = new Date('2026-10-09T14:00:00Z'); // 16:00 Berlin, 4h notice reaches 20:00
		const bookable = getBookableDateKeys(MOCK_EVENT_TYPE, lateAfternoon);
		expect(bookable.has(TODAY)).toBe(false);
		expect(bookable.has('2026-10-12')).toBe(true);
	});

	it('never includes a weekend', () => {
		const morning = new Date('2026-10-09T06:00:00Z');
		const bookable = getBookableDateKeys(MOCK_EVENT_TYPE, morning);
		expect(bookable.has('2026-10-10')).toBe(false);
		expect(bookable.has('2026-10-11')).toBe(false);
	});
});

describe('isOfferedSlot', () => {
	const MONDAY_MORNING = new Date('2026-10-12T06:00:00Z'); // 08:00 Berlin

	it('accepts a real slot later today', () => {
		expect(isOfferedSlot(MOCK_EVENT_TYPE, new Date('2026-10-12T15:00:00Z'), MONDAY_MORNING)).toBe(true);
	});

	it('rejects a time in the past', () => {
		expect(isOfferedSlot(MOCK_EVENT_TYPE, new Date('2020-01-01T10:00:00Z'), MONDAY_MORNING)).toBe(false);
	});

	it('rejects a time the host never offers', () => {
		expect(isOfferedSlot(MOCK_EVENT_TYPE, new Date('2026-10-13T08:00:00Z'), MONDAY_MORNING)).toBe(false);
	});

	it('rejects a weekend slot', () => {
		expect(isOfferedSlot(MOCK_EVENT_TYPE, new Date('2026-10-17T15:00:00Z'), MONDAY_MORNING)).toBe(false);
	});
});
