import { describe, expect, it } from 'vitest';
import { parseStartParam, parseTimeZoneParam, validateBookingDetails } from './validation';

describe('validateBookingDetails', () => {
	it('accepts a filled form', () => {
		expect(validateBookingDetails({ name: 'Sam', email: 'sam@example.com', notes: '' })).toEqual({});
	});

	it('flags a blank name and a bad email', () => {
		const errors = validateBookingDetails({ name: '  ', email: 'nope', notes: '' });
		expect(errors.name).toBeDefined();
		expect(errors.email).toBeDefined();
	});
});

describe('query parsing', () => {
	it('rejects a start value that is not a date', () => {
		expect(parseStartParam('banana')).toBeNull();
		expect(parseStartParam(undefined)).toBeNull();
	});

	it('falls back for an unknown time zone', () => {
		expect(parseTimeZoneParam('Mars/Olympus', 'UTC')).toBe('UTC');
		expect(parseTimeZoneParam('Asia/Tokyo', 'UTC')).toBe('Asia/Tokyo');
	});
});
