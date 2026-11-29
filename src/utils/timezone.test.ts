import { describe, expect, it } from 'vitest';
import { COMMON_TIME_ZONES, getZoneOptions, todayKeyInZone, zonedTimeToInstant } from './timezone';

describe('zonedTimeToInstant', () => {
	it('reads 17:00 Berlin summer time as 15:00 UTC', () => {
		expect(zonedTimeToInstant('2026-06-10', '17:00', 'Europe/Berlin').toISOString()).toBe('2026-06-10T15:00:00.000Z');
	});

	it('reads 17:00 Berlin winter time as 16:00 UTC', () => {
		expect(zonedTimeToInstant('2026-11-10', '17:00', 'Europe/Berlin').toISOString()).toBe('2026-11-10T16:00:00.000Z');
	});
});

describe('todayKeyInZone', () => {
	it('is already tomorrow in Tokyo when it is late evening in UTC', () => {
		expect(todayKeyInZone(new Date('2026-10-09T20:00:00Z'), 'Asia/Tokyo')).toBe('2026-10-10');
	});
});

describe('getZoneOptions', () => {
	it('keeps the common list as is when the zone is in it', () => {
		expect(getZoneOptions('Asia/Kolkata')).toBe(COMMON_TIME_ZONES);
	});

	it('puts an uncommon zone on top', () => {
		const options = getZoneOptions('Pacific/Auckland');
		expect(options[0]).toBe('Pacific/Auckland');
		expect(options).toHaveLength(COMMON_TIME_ZONES.length + 1);
	});
});
