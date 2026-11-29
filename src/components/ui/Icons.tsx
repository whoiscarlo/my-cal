import type { JSX } from 'solid-js';

// Small inline icons so the app needs no icon package.

export type ChevronDirection = 'left' | 'right';

const CHEVRON_PATH: Record<ChevronDirection, string> = {
	left: 'M15 6l-6 6 6 6',
	right: 'M9 6l6 6-6 6',
};

export const ClockIcon = (): JSX.Element => {
	return (
		<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
			<circle cx="12" cy="12" r="9" />
			<path d="M12 7v5l3 2" stroke-linecap="round" />
		</svg>
	);
};

export const GlobeIcon = (): JSX.Element => {
	return (
		<svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true">
			<path d="M12 2a10 10 0 100 20 10 10 0 000-20zm6.9 6h-3a15.7 15.7 0 00-1.4-3.6A8 8 0 0118.9 8zM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4zM4.3 14a8.2 8.2 0 010-4h3.4a16.5 16.5 0 000 4H4.3zm.8 2h3a15.7 15.7 0 001.4 3.6A8 8 0 015.1 16zm3-8h-3a8 8 0 014.4-3.6C8.9 5.5 8.4 6.7 8.1 8zM12 20c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4zm2.3-6H9.7a14.7 14.7 0 010-4h4.6a14.7 14.7 0 010 4zm.2 5.6c.6-1.1 1.1-2.3 1.4-3.6h3a8 8 0 01-4.4 3.6zM16.3 14a16.5 16.5 0 000-4h3.4a8.2 8.2 0 010 4h-3.4z" />
		</svg>
	);
};

export const ChevronIcon = (props: { direction: ChevronDirection }): JSX.Element => {
	return (
		<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
			<path d={CHEVRON_PATH[props.direction]} stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	);
};

export const ArrowLeftIcon = (): JSX.Element => {
	return (
		<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
			<path d="M19 12H5m6-6l-6 6 6 6" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	);
};

// Simple lotus mark for the demo brand. Its colors are artwork, not theme tokens.
export const LotusLogo = (): JSX.Element => {
	return (
		<svg viewBox="0 0 80 56" class="h-14 w-20" aria-hidden="true">
			<path d="M40 50C28 44 22 30 26 16c8 6 14 18 14 34z" fill="#A7C7E7" />
			<path d="M40 50c12-6 18-20 14-34-8 6-14 18-14 34z" fill="#C9B6E4" />
			<path d="M40 50C24 50 10 42 6 30c12-2 26 6 34 20z" fill="#B8E0D2" />
			<path d="M40 50c16 0 30-8 34-20-12-2-26 6-34 20z" fill="#F4C6D7" />
			<circle cx="40" cy="12" r="4" fill="#476788" />
			<path d="M40 16v18M32 22l8 4 8-4" stroke="#476788" stroke-width="2.5" stroke-linecap="round" fill="none" />
		</svg>
	);
};
