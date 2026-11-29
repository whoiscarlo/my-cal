import { createMemo, createSignal, Show } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { MOCK_EVENT_TYPE } from '@/data/mockEventType';
import { PATHS, SEARCH_KEYS } from '@/constants/navigation';
import { HostPanel } from '@/components/booking/HostPanel';
import { MonthCalendar } from '@/components/booking/MonthCalendar';
import { TimeSlotList } from '@/components/booking/TimeSlotList';
import { TimeZonePicker } from '@/components/booking/TimeZonePicker';
import { addDays, parseDateKey, shiftMonth } from '@/utils/calendar';
import { isDateBookable, slotsForDate } from '@/utils/availability';
import { detectTimeZone, todayKeyInZone } from '@/utils/timezone';

export default function BookingPage() {
	const event = MOCK_EVENT_TYPE;
	const navigate = useNavigate();
	const now = new Date();
	const todayKey = todayKeyInZone(now, event.hostTimeZone);
	const lastKey = addDays(todayKey, event.bookingWindowDays);
	const firstMonth = parseDateKey(todayKey);
	const lastMonth = parseDateKey(lastKey);

	const [timeZone, setTimeZone] = createSignal(detectTimeZone());
	const [viewMonth, setViewMonth] = createSignal({ year: firstMonth.year, monthIndex: firstMonth.monthIndex });
	const [selectedDateKey, setSelectedDateKey] = createSignal<string | null>(null);
	const [selectedSlot, setSelectedSlot] = createSignal<Date | null>(null);

	const monthOrdinal = (year: number, monthIndex: number) => year * 12 + monthIndex;
	const viewOrdinal = () => monthOrdinal(viewMonth().year, viewMonth().monthIndex);

	/* A day is clickable only if it is a working day inside the window AND it
	 * still has a slot in the future (today after 19:30 has none). */
	const isBookable = (dateKey: string) =>
		isDateBookable(event, dateKey, todayKey) && slotsForDate(event, dateKey, now).length > 0;

	const slots = createMemo(() => {
		const dateKey = selectedDateKey();
		return dateKey ? slotsForDate(event, dateKey, now) : [];
	});

	const selectDate = (dateKey: string) => {
		setSelectedDateKey(dateKey);
		setSelectedSlot(null);
	};

	const confirmSlot = (slot: Date) => {
		const params = new URLSearchParams({ [SEARCH_KEYS.START]: slot.toISOString(), [SEARCH_KEYS.TIME_ZONE]: timeZone() });
		navigate(`${PATHS.CONFIRM}?${params.toString()}`);
	};

	return (
		<main class="flex min-h-screen items-start justify-center px-4 py-8 md:items-center">
			<div class="flex w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm md:flex-row">
				<HostPanel event={event} />
				<section class="flex-1 px-6 py-8 md:px-8">
					<h2 class="mb-6 text-xl font-bold text-ink">Select a Date &amp; Time</h2>
					<div class="flex flex-col gap-8 lg:flex-row">
						<div class="flex-1">
							<MonthCalendar
								year={viewMonth().year}
								monthIndex={viewMonth().monthIndex}
								selectedDateKey={selectedDateKey()}
								isBookable={isBookable}
								canGoBack={viewOrdinal() > monthOrdinal(firstMonth.year, firstMonth.monthIndex)}
								canGoForward={viewOrdinal() < monthOrdinal(lastMonth.year, lastMonth.monthIndex)}
								onSelectDate={selectDate}
								onShiftMonth={(delta) => setViewMonth(shiftMonth(viewMonth().year, viewMonth().monthIndex, delta))}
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
			</div>
		</main>
	);
}
