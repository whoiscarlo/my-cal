import { createSignal, Show } from 'solid-js';
import { A, useNavigate, useSearchParams } from '@solidjs/router';
import { MOCK_EVENT_TYPE } from '@/data/mockEventType';
import { PATHS, SEARCH_KEYS } from '@/constants/navigation';
import { HostPanel } from '@/components/booking/HostPanel';
import { ArrowLeftIcon, GlobeIcon } from '@/components/ui/Icons';
import { fmtMeetingRange } from '@/utils/format';
import { detectTimeZone, zoneLongName } from '@/utils/timezone';
import { parseStartParam, parseTimeZoneParam, validateBookingDetails, type FieldErrors } from '@/utils/validation';

const INPUT_CLASS =
	'w-full rounded-md border border-slate-300 px-3 py-2.5 text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft';

function readParam(value: string | string[] | undefined): string | undefined {
	return Array.isArray(value) ? value[0] : value;
}

export default function ConfirmPage() {
	const event = MOCK_EVENT_TYPE;
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const start = parseStartParam(readParam(searchParams[SEARCH_KEYS.START]));
	const timeZone = parseTimeZoneParam(readParam(searchParams[SEARCH_KEYS.TIME_ZONE]), detectTimeZone());

	const [name, setName] = createSignal('');
	const [email, setEmail] = createSignal('');
	const [notes, setNotes] = createSignal('');
	const [errors, setErrors] = createSignal<FieldErrors>({});
	const [scheduled, setScheduled] = createSignal(false);

	const submit = (submitEvent: SubmitEvent) => {
		submitEvent.preventDefault();
		const found = validateBookingDetails({ name: name(), email: email(), notes: notes() });
		setErrors(found);
		if (Object.keys(found).length === 0) setScheduled(true);
	};

	return (
		<main class="flex min-h-screen items-start justify-center px-4 py-8 md:items-center">
			<Show
				when={start}
				fallback={
					<div class="text-center">
						<p class="mb-4 text-ink-muted">That time link is not valid.</p>
						<A href={PATHS.BOOKING} class="font-semibold text-brand hover:underline">Pick a time</A>
					</div>
				}
			>
				{(startTime) => (
					<div class="flex w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm md:flex-row">
						<HostPanel event={event}>
							<div class="flex flex-col gap-2 text-sm font-semibold text-ink-muted">
								<p>{fmtMeetingRange(startTime(), event.durationMinutes, timeZone)}</p>
								<p class="flex items-center gap-2">
									<GlobeIcon />
									{zoneLongName(timeZone, startTime())}
								</p>
							</div>
						</HostPanel>
						<section class="flex-1 px-6 py-8 md:px-8">
							<Show
								when={!scheduled()}
								fallback={
									<div class="flex flex-col items-center gap-3 py-12 text-center">
										<div class="flex h-12 w-12 items-center justify-center rounded-full bg-available text-2xl text-white">✓</div>
										<h2 class="text-2xl font-bold text-ink">You are scheduled</h2>
										<p class="text-ink-muted">A calendar invite is on its way to {email().trim()}.</p>
										<A href={PATHS.BOOKING} class="mt-4 font-semibold text-brand hover:underline">Book another time</A>
									</div>
								}
							>
								<button
									type="button"
									aria-label="Back"
									onClick={() => navigate(-1)}
									class="mb-6 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-brand hover:bg-brand-soft"
								>
									<ArrowLeftIcon />
								</button>
								<h2 class="mb-6 text-xl font-bold text-ink">Enter Details</h2>
								<form class="flex max-w-md flex-col gap-5" onSubmit={submit} novalidate>
									<label class="flex flex-col gap-1.5 text-sm font-bold text-ink">
										Name *
										<input class={INPUT_CLASS} value={name()} onInput={(inputEvent) => setName(inputEvent.currentTarget.value)} />
										<Show when={errors().name}>{(message) => <span class="font-normal text-rose-600">{message()}</span>}</Show>
									</label>
									<label class="flex flex-col gap-1.5 text-sm font-bold text-ink">
										Email *
										<input type="email" class={INPUT_CLASS} value={email()} onInput={(inputEvent) => setEmail(inputEvent.currentTarget.value)} />
										<Show when={errors().email}>{(message) => <span class="font-normal text-rose-600">{message()}</span>}</Show>
									</label>
									<label class="flex flex-col gap-1.5 text-sm font-bold text-ink">
										Please share anything that will help prepare for our meeting.
										<textarea rows={4} class={INPUT_CLASS} value={notes()} onInput={(inputEvent) => setNotes(inputEvent.currentTarget.value)} />
									</label>
									<button type="submit" class="self-start rounded-full bg-brand px-6 py-3 font-bold text-white transition-colors hover:bg-brand-hover">
										Schedule Event
									</button>
								</form>
							</Show>
						</section>
					</div>
				)}
			</Show>
		</main>
	);
}
