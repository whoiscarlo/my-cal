import { createMemo, createSignal, onCleanup, Show, type JSX } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { MOCK_EVENT_TYPE } from '@/data/mockEventType';
import { PATHS, SEARCH_KEYS } from '@/constants/navigation';
import { BookingCard } from '@/components/booking/BookingCard';
import { HostPanel } from '@/components/booking/HostPanel';
import { MonthCalendar } from '@/components/booking/MonthCalendar';
import { TimeSlotList } from '@/components/booking/TimeSlotList';
import { TimeZonePicker } from '@/components/booking/TimeZonePicker';
import { addDays, clampMonth, isMonthBefore, shiftMonth, toMonthRef, type MonthRef } from '@/utils/calendar';
import { getBookableDateKeys, getDaySlots, isOfferedSlot, keepOfferedSlots } from '@/utils/availability';
import { detectTimeZone, toDateKeyInZone } from '@/utils/timezone';

/* One clock for the whole page: availability and the time zone label both read
 * it, so a tab left open drops slots that have passed their notice cutoff. */
export const CLOCK_TICK_MS = 30_000;

const BookingPage = (): JSX.Element => {
	const event = MOCK_EVENT_TYPE;
	const navigate = useNavigate();
	const ownTimeZone = detectTimeZone();

	const [now, setNow] = createSignal(new Date());
	const timer = setInterval(() => setNow(new Date()), CLOCK_TICK_MS);
	onCleanup(() => clearInterval(timer));

	const todayKey = createMemo(() => toDateKeyInZone(now(), event.hostTimeZone));
	const firstMonth = createMemo(() => toMonthRef(todayKey()));
	const lastMonth = createMemo(() => toMonthRef(addDays(todayKey(), event.bookingWindowDays)));
	const bookableDateKeys = createMemo(() => getBookableDateKeys(event, now()));

	const [timeZone, setTimeZone] = createSignal(ownTimeZone);
	// The month the visitor paged to. viewMonth pins it inside the open range, so midnight moves a closed month along.
	const [pickedMonth, setPickedMonth] = createSignal<MonthRef>(firstMonth());
	const [pickedDateKey, setPickedDateKey] = createSignal<string | null>(null);
	const [pickedSlot, setPickedSlot] = createSignal<Date | null>(null);
	const [hasSlotClosed, setHasSlotClosed] = createSignal(false);

	const viewMonth = createMemo(() => clampMonth(pickedMonth(), firstMonth(), lastMonth()));

	// A picked day that closes while the tab is open stops being selected.
	const selectedDateKey = createMemo(() => {
		const dateKey = pickedDateKey();
		return dateKey && bookableDateKeys().has(dateKey) ? dateKey : null;
	});

	/* Built once per day, not per tick: filtering keeps the same Date objects,
	 * so <For> keeps its buttons and keyboard focus survives the clock. */
	const daySlots = createMemo(() => {
		const dateKey = selectedDateKey();
		return dateKey ? getDaySlots(event, dateKey) : [];
	});
	const slots = createMemo(() => keepOfferedSlots(event, daySlots(), now()));
	const selectedSlot = createMemo(() => {
		const picked = pickedSlot();
		return slots().find((slot) => slot.getTime() === picked?.getTime()) ?? null;
	});

	const changeMonth = (delta: number): void => {
		setPickedMonth(shiftMonth(viewMonth(), delta));
	};

	const selectDate = (dateKey: string): void => {
		setPickedDateKey(dateKey);
		setPickedSlot(null);
		setHasSlotClosed(false);
	};

	const selectSlot = (slot: Date): void => {
		setPickedSlot(slot);
		setHasSlotClosed(false);
	};

	const confirmSlot = (slot: Date): void => {
		const clickedAt = new Date();
		// The clock ticks every 30 s; a slot can pass its cutoff in between.
		if (!isOfferedSlot(event, slot, clickedAt)) {
			setNow(clickedAt);
			setHasSlotClosed(true);
			return;
		}
		const params = new URLSearchParams({
			[SEARCH_KEYS.START]: slot.toISOString(),
			[SEARCH_KEYS.TIME_ZONE]: timeZone(),
		});
		navigate(`${PATHS.CONFIRM}?${params.toString()}`);
	};

	return (
		<main class="flex min-h-screen items-start justify-center px-4 py-8 md:items-center">
			<BookingCard>
				<HostPanel event={event} />
				<section class="flex-1 px-6 py-8 md:px-8">
					<h2 class="mb-6 text-xl font-bold text-ink">Select a Date &amp; Time</h2>
					<Show when={hasSlotClosed()}>
						<p role="status" class="-mt-3 mb-6 text-sm font-semibold text-danger">
							That time just closed. Please pick another.
						</p>
					</Show>
					<div class="flex flex-col gap-8 lg:flex-row">
						<div class="flex-1">
							<MonthCalendar
								month={viewMonth()}
								selectedDateKey={selectedDateKey()}
								bookableDateKeys={bookableDateKeys()}
								canGoBack={isMonthBefore(firstMonth(), viewMonth())}
								canGoForward={isMonthBefore(viewMonth(), lastMonth())}
								onSelectDate={selectDate}
								onShiftMonth={changeMonth}
							/>
							<TimeZonePicker value={timeZone()} ownTimeZone={ownTimeZone} now={now()} onChange={setTimeZone} />
						</div>
						<Show when={selectedDateKey()}>
							{(dateKey) => (
								<div class="lg:w-56">
									<TimeSlotList
										dateKey={dateKey()}
										slots={slots()}
										timeZone={timeZone()}
										selectedSlot={selectedSlot()}
										onSelectSlot={selectSlot}
										onConfirmSlot={confirmSlot}
									/>
								</div>
							)}
						</Show>
					</div>
				</section>
			</BookingCard>
		</main>
	);
};

export default BookingPage;
