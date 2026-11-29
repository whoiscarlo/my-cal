export interface BookingDetails {
	name: string;
	email: string;
	notes: string;
}

export type FieldErrors = Partial<Record<'name' | 'email', string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 120;

/* Returns one message per bad field; an empty object means the form is valid. */
export function validateBookingDetails(details: BookingDetails): FieldErrors {
	const name = details.name.trim();
	const email = details.email.trim();
	return {
		...(name ? {} : { name: 'Please enter your name.' }),
		...(name.length > MAX_NAME_LENGTH ? { name: 'Name is too long.' } : {}),
		...(EMAIL_PATTERN.test(email) ? {} : { email: 'Please enter a valid email address.' }),
	};
}

/* Reads the ?start= query value. Returns null for anything that is not a real date. */
export function parseStartParam(raw: string | undefined): Date | null {
	if (!raw) return null;
	const parsed = new Date(raw);
	return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/* Reads the ?tz= query value. Falls back when the zone is unknown to Intl. */
export function parseTimeZoneParam(raw: string | undefined, fallback: string): string {
	if (!raw) return fallback;
	try {
		new Intl.DateTimeFormat('en-US', { timeZone: raw });
		return raw;
	} catch {
		return fallback;
	}
}
