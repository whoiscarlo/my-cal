import type { JSX } from 'solid-js';

interface Props {
	children: JSX.Element;
}

// The white two-column card both the booking page and the confirm page sit in.
export const BookingCard = (props: Props): JSX.Element => {
	return (
		<div class="flex w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-line bg-white shadow-sm md:flex-row">
			{props.children}
		</div>
	);
};
