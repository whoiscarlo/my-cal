import { Show, type JSX } from 'solid-js';
import type { EventType } from '@/models/eventType';
import { ClockIcon, LotusLogo } from '@/components/ui/Icons';

interface Props {
	event: EventType;
	// Extra rows under the description, e.g. the chosen time on the confirm page.
	children?: JSX.Element;
}

/* Left column: brand, host, event title, length, description. Shared by the
 * booking page and the confirm page so both read as the same event. */
export const HostPanel = (props: Props): JSX.Element => {
	return (
		<aside class="flex flex-col border-b border-line md:w-80 md:shrink-0 md:border-r md:border-b-0">
			<div class="flex flex-col items-center gap-2 border-b border-line px-6 py-8">
				<LotusLogo />
				<span class="font-serif text-xl text-ink">{props.event.brandName}</span>
			</div>
			<div class="flex flex-1 flex-col gap-4 px-6 py-6">
				<div
					class="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-200 to-rose-300 text-lg font-semibold text-ink"
					aria-hidden="true"
				>
					{props.event.hostInitials}
				</div>
				<div>
					<p class="font-semibold text-ink-muted">{props.event.hostName}</p>
					<h1 class="mt-1 text-3xl leading-tight font-bold text-ink">{props.event.title}</h1>
				</div>
				<p class="flex items-center gap-2 font-semibold text-ink-muted">
					<ClockIcon />
					{props.event.durationMinutes} min
				</p>
				<p class="text-ink-muted">{props.event.description}</p>
				<Show when={props.children}>{props.children}</Show>
				<div class="mt-auto flex gap-8 pt-6 text-sm">
					<a href="#cookies" class="text-brand hover:underline">
						Cookie settings
					</a>
					<a href="#privacy" class="text-brand hover:underline">
						Privacy Policy
					</a>
				</div>
			</div>
		</aside>
	);
};
