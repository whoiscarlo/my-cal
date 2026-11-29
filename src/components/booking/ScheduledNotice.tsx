import type { JSX } from 'solid-js';
import { A } from '@solidjs/router';
import { PATHS } from '@/constants/navigation';

interface Props {
	email: string;
}

export const ScheduledNotice = (props: Props): JSX.Element => {
	return (
		<div class="flex flex-col items-center gap-3 py-12 text-center">
			<div class="flex h-12 w-12 items-center justify-center rounded-full bg-available text-2xl text-white">✓</div>
			<h2 class="text-2xl font-bold text-ink">You are scheduled</h2>
			<p class="text-ink-muted">A calendar invite is on its way to {props.email}.</p>
			<A href={PATHS.BOOKING} class="mt-4 font-semibold text-brand hover:underline">
				Book another time
			</A>
		</div>
	);
};
