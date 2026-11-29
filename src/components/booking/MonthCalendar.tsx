import { For, Show, type JSX } from 'solid-js';
import { buildMonthGrid, WEEKDAY_LABELS, type MonthRef } from '@/utils/calendar';
import { fmtMonthHeading } from '@/utils/format';
import { ChevronIcon } from '@/components/ui/Icons';

interface Props {
	month: MonthRef;
	selectedDateKey: string | null;
	bookableDateKeys: ReadonlySet<string>;
	canGoBack: boolean;
	canGoForward: boolean;
	onSelectDate: (dateKey: string) => void;
	onShiftMonth: (delta: number) => void;
}

type DayState = 'selected' | 'bookable' | 'closed';

const DAY_BASE = 'mx-auto flex h-11 w-11 items-center justify-center rounded-full text-base transition-colors';

const DAY_STATE_CLASS: Record<DayState, string> = {
	selected: `${DAY_BASE} bg-brand font-bold text-white`,
	bookable: `${DAY_BASE} bg-brand-soft font-bold text-brand hover:bg-brand-soft-hover`,
	closed: `${DAY_BASE} cursor-default text-slate-400`,
};

const NAV_BUTTON_CLASS =
	'flex h-10 w-10 items-center justify-center rounded-full text-brand transition-colors enabled:bg-brand-soft enabled:hover:bg-brand-soft-hover disabled:text-slate-300';

export const MonthCalendar = (props: Props): JSX.Element => {
	const cells = () => {
		return buildMonthGrid(props.month);
	};

	const getDayState = (dateKey: string): DayState => {
		if (dateKey === props.selectedDateKey) return 'selected';
		return props.bookableDateKeys.has(dateKey) ? 'bookable' : 'closed';
	};

	return (
		<div>
			<div class="mb-6 flex items-center justify-center gap-6">
				<button
					type="button"
					aria-label="Previous month"
					disabled={!props.canGoBack}
					onClick={() => props.onShiftMonth(-1)}
					class={NAV_BUTTON_CLASS}
				>
					<ChevronIcon direction="left" />
				</button>
				<span class="w-36 text-center text-ink">{fmtMonthHeading(props.month)}</span>
				<button
					type="button"
					aria-label="Next month"
					disabled={!props.canGoForward}
					onClick={() => props.onShiftMonth(1)}
					class={NAV_BUTTON_CLASS}
				>
					<ChevronIcon direction="right" />
				</button>
			</div>
			<div class="grid grid-cols-7 gap-y-2">
				<For each={WEEKDAY_LABELS}>
					{(label) => <div class="pb-2 text-center text-xs font-medium text-ink">{label}</div>}
				</For>
				<For each={cells()}>
					{(cell) => (
						<Show when={cell} fallback={<div />}>
							{(day) => (
								<button
									type="button"
									class={DAY_STATE_CLASS[getDayState(day().dateKey)]}
									disabled={!props.bookableDateKeys.has(day().dateKey)}
									aria-pressed={day().dateKey === props.selectedDateKey}
									aria-label={day().dateKey}
									onClick={() => props.onSelectDate(day().dateKey)}
								>
									{day().dayOfMonth}
								</button>
							)}
						</Show>
					)}
				</For>
			</div>
		</div>
	);
};
