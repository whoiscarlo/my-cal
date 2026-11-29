import { createMemo, createSignal, Show, type JSX } from 'solid-js';
import { A, useNavigate, useSearchParams } from '@solidjs/router';
import { MOCK_EVENT_TYPE } from '@/data/mockEventType';
import { PATHS, SEARCH_KEYS } from '@/constants/navigation';
import { PRIMARY_FILL } from '@/constants/styles';
import { BookingCard } from '@/components/booking/BookingCard';
import { HostPanel } from '@/components/booking/HostPanel';
import { FormField, TextArea, TextInput } from '@/components/booking/FormField';
import { ScheduledNotice } from '@/components/booking/ScheduledNotice';
import { ArrowLeftIcon, GlobeIcon } from '@/components/ui/Icons';
import { isOfferedSlot } from '@/utils/availability';
import { fmtMeetingRange } from '@/utils/format';
import { detectTimeZone, getZoneLongName } from '@/utils/timezone';
import {
	hasFieldErrors,
	parseStartParam,
	parseTimeZoneParam,
	validateBookingDetails,
	type FieldErrors,
} from '@/utils/validation';

// The router gives an array when a key repeats in the URL; the first one wins.
const readParam = (value: string | string[] | undefined): string | undefined => {
	return Array.isArray(value) ? value[0] : value;
};

const NotAvailable = (): JSX.Element => {
	return (
		<div class="text-center">
			<p class="mb-4 text-ink-muted">That time is not available any more.</p>
			<A href={PATHS.BOOKING} class="font-semibold text-brand hover:underline">
				Pick another time
			</A>
		</div>
	);
};

interface SlotDetailsProps {
	start: Date;
	timeZone: string;
}

/* Everything that belongs to one booking link: the form, its errors and the
 * "scheduled" state. The page mounts a fresh copy per start time, so Back and
 * Forward between two links never carry one link's result over to the other. */
const SlotDetails = (props: SlotDetailsProps): JSX.Element => {
	const event = MOCK_EVENT_TYPE;
	const navigate = useNavigate();
	const [checkedAt, setCheckedAt] = createSignal(new Date());
	// An old tab or an edited link can carry a time that is past, too soon, or never offered.
	const isOffered = createMemo(() => isOfferedSlot(event, props.start, checkedAt()));

	const [name, setName] = createSignal('');
	const [email, setEmail] = createSignal('');
	const [notes, setNotes] = createSignal('');
	const [errors, setErrors] = createSignal<FieldErrors>({});
	const [isScheduled, setIsScheduled] = createSignal(false);

	// shortcut: nothing is sent anywhere yet. Post the booking here once a backend exists.
	const submit = (submitEvent: SubmitEvent): void => {
		submitEvent.preventDefault();
		const found = validateBookingDetails({ name: name(), email: email(), notes: notes() });
		setErrors(found);
		if (hasFieldErrors(found)) return;
		// The form can sit open past the notice cutoff, so check the time again at the moment of booking.
		setCheckedAt(new Date());
		if (!isOffered()) return;
		setIsScheduled(true);
	};

	return (
		<Show when={isOffered()} fallback={<NotAvailable />}>
			<BookingCard>
				<HostPanel event={event}>
					<div class="flex flex-col gap-2 text-sm font-semibold text-ink-muted">
						<p>{fmtMeetingRange(props.start, event.durationMinutes, props.timeZone)}</p>
						<p class="flex items-center gap-2">
							<GlobeIcon />
							{getZoneLongName(props.timeZone, props.start)}
						</p>
					</div>
				</HostPanel>
				<section class="flex-1 px-6 py-8 md:px-8">
					<Show when={!isScheduled()} fallback={<ScheduledNotice email={email().trim()} />}>
						<button
							type="button"
							aria-label="Back"
							onClick={() => navigate(-1)}
							class="mb-6 flex h-10 w-10 items-center justify-center rounded-full border border-line text-brand hover:bg-brand-soft"
						>
							<ArrowLeftIcon />
						</button>
						<h2 class="mb-6 text-xl font-bold text-ink">Enter Details</h2>
						<form class="flex max-w-md flex-col gap-5" onSubmit={submit} novalidate>
							<FormField label="Name *" error={errors().name}>
								<TextInput value={name()} onValue={setName} />
							</FormField>
							<FormField label="Email *" error={errors().email}>
								<TextInput type="email" value={email()} onValue={setEmail} />
							</FormField>
							<FormField label="Please share anything that will help prepare for our meeting.">
								<TextArea rows={4} value={notes()} onValue={setNotes} />
							</FormField>
							<button type="submit" class={`self-start rounded-full px-6 py-3 ${PRIMARY_FILL}`}>
								Schedule Event
							</button>
						</form>
					</Show>
				</section>
			</BookingCard>
		</Show>
	);
};

const isSameInstant = (previous: Date | null, next: Date | null): boolean => {
	return previous?.getTime() === next?.getTime();
};

const ConfirmPage = (): JSX.Element => {
	const [searchParams] = useSearchParams();
	// Compared by time, so only a different start time mounts a fresh form below.
	const parsedStart = createMemo(() => parseStartParam(readParam(searchParams[SEARCH_KEYS.START])), null, {
		equals: isSameInstant,
	});
	const timeZone = createMemo(() => parseTimeZoneParam(readParam(searchParams[SEARCH_KEYS.TIME_ZONE]), detectTimeZone()));

	return (
		<main class="flex min-h-screen items-start justify-center px-4 py-8 md:items-center">
			<Show when={parsedStart()} keyed fallback={<NotAvailable />}>
				{(start) => <SlotDetails start={start} timeZone={timeZone()} />}
			</Show>
		</main>
	);
};

export default ConfirmPage;
