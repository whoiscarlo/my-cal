import { describe, expect, it } from 'vitest';
import { COMMON_TIME_ZONES, getZoneOptions, toDateKeyInZone, zonedTimeToInstant } from './timezone';

describe('zonedTimeToInstant', () => {
	it('reads 17:00 Berlin summer time as 15:00 UTC', () => {
		expect(zonedTimeToInstant('2026-06-10', '17:00', 'Europe/Berlin').toISOString()).toBe('2026-06-10T15:00:00.000Z');
	});

	it('reads 17:00 Berlin winter time as 16:00 UTC', () => {
		expect(zonedTimeToInstant('2026-11-10', '17:00', 'Europe/Berlin').toISOString()).toBe('2026-11-10T16:00:00.000Z');
	});
});

describe('toDateKeyInZone', () => {
	it('is already tomorrow in Tokyo when it is late evening in UTC', () => {
		expect(toDateKeyInZone(new Date('2026-10-09T20:00:00Z'), 'Asia/Tokyo')).toBe('2026-10-10');
	});
});

describe('getZoneOptions', () => {
	it('lists only the common zones when both zones are common', () => {
		expect(getZoneOptions('Asia/Kolkata', 'UTC')).toEqual([...COMMON_TIME_ZONES]);
	});

	it('puts an uncommon own zone on top', () => {
		const options = getZoneOptions('Pacific/Auckland', 'Pacific/Auckland');
		expect(options[0]).toBe('Pacific/Auckland');
		expect(options).toHaveLength(COMMON_TIME_ZONES.length + 1);
	});

	it('keeps the own zone listed after the visitor picks UTC', () => {
		expect(getZoneOptions('Pacific/Auckland', 'UTC')).toContain('Pacific/Auckland');
	});
});
