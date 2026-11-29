import { createMemo, createSignal, onCleanup, Show, type JSX } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { MOCK_EVENT_TYPE } from '@/data/mockEventType';
import { PATHS, SEARCH_KEYS } from '@/constants/navigation';
import { BookingCard } from '@/components/booking/BookingCard';
import { HostPanel } from '@/components/booking/HostPanel';
import { MonthCalendar } from '@/components/booking/MonthCalendar';
import { TimeSlotList } from '@/components/booking/TimeSlotList';
import { TimeZonePicker } from '@/components/booking/TimeZonePicker';
import { addDays, isMonthBefore, shiftMonth, toMonthRef, type MonthRef } from '@/utils/calendar';
import { getBookableDateKeys, slotsForDate } from '@/utils/availability';
import { detectTimeZone, todayKeyInZone } from '@/utils/timezone';

// How often availability is worked out again, so a tab left open drops slots that have passed.
const AVAILABILITY_REFRESH_MS = 60_000;

const BookingPage = (): JSX.Element => {
	const event = MOCK_EVENT_TYPE;
	const navigate = useNavigate();

	const [now, setNow] = createSignal(new Date());
	const timer = setInterval(() => setNow(new Date()), AVAILABILITY_REFRESH_MS);
	onCleanup(() => clearInterval(timer));

	const todayKey = createMemo(() => todayKeyInZone(now(), event.hostTimeZone));
	const firstMonth = createMemo(() => toMonthRef(todayKey()));
	const lastMonth = createMemo(() => toMonthRef(addDays(todayKey(), event.bookingWindowDays)));
	const bookableDateKeys = createMemo(() => getBookableDateKeys(event, now()));

	const [timeZone, setTimeZone] = createSignal(detectTimeZone());
	const [viewMonth, setViewMonth] = createSignal<MonthRef>(firstMonth());
	const [selectedDateKey, setSelectedDateKey] = createSignal<string | null>(null);
	const [selectedSlot, setSelectedSlot] = createSignal<Date | null>(null);

	const slots = createMemo(() => {
		const dateKey = selectedDateKey();
		return dateKey ? slotsForDate(event, dateKey, now()) : [];
	});

	const changeMonth = (delta: number): void => {
		const nextMonth = shiftMonth(viewMonth(), delta);
		setViewMonth(nextMonth);
	};

	const selectDate = (dateKey: string): void => {
		setSelectedDateKey(dateKey);
		setSelectedSlot(null);
	};

	const confirmSlot = (slot: Date): void => {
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
							<TimeZonePicker value={timeZone()} onChange={setTimeZone} />
						</div>
						<Show when={selectedDateKey()}>
							{(dateKey) => (
								<div class="lg:w-56">
									<TimeSlotList
										dateKey={dateKey()}
										slots={slots()}
										timeZone={timeZone()}
										selectedSlot={selectedSlot()}
										onSelectSlot={setSelectedSlot}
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
