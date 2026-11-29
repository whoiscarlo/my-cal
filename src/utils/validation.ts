import { isKnownTimeZone } from '@/utils/timezone';

export interface BookingDetails {
	name: string;
	email: string;
	notes: string;
}

export type BookingField = 'name' | 'email';

export type FieldErrors = Partial<Record<BookingField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 120;

const getNameError = (rawName: string): string | null => {
	const name = rawName.trim();
	if (!name) return 'Please enter your name.';
	if (name.length > MAX_NAME_LENGTH) return 'Name is too long.';
	return null;
};

const getEmailError = (rawEmail: string): string | null => {
	return EMAIL_PATTERN.test(rawEmail.trim()) ? null : 'Please enter a valid email address.';
};

// One message per bad field; an empty object means the form is valid.
export const validateBookingDetails = (details: BookingDetails): FieldErrors => {
	const nameError = getNameError(details.name);
	const emailError = getEmailError(details.email);
	return {
		...(nameError ? { name: nameError } : {}),
		...(emailError ? { email: emailError } : {}),
	};
};

export const hasFieldErrors = (errors: FieldErrors): boolean => {
	return Object.keys(errors).length > 0;
};

// Reads the ?start= query value. Returns null for anything that is not a real date.
export const parseStartParam = (raw: string | undefined): Date | null => {
	if (!raw) return null;
	const parsed = new Date(raw);
	return Number.isNaN(parsed.getTime()) ? null : parsed;
};

// Reads the ?tz= query value. Falls back when the zone is unknown to Intl.
export const parseTimeZoneParam = (raw: string | undefined, fallback: string): string => {
	if (!raw) return fallback;
	return isKnownTimeZone(raw) ? raw : fallback;
};
