import { For, Show, type JSX } from 'solid-js';
import { buildMonthGrid, WEEKDAY_LABELS } from '@/utils/calendar';
import { fmtMonthHeading } from '@/utils/format';
import { ChevronIcon } from '@/components/ui/Icons';

interface Props {
	year: number;
	monthIndex: number;
	selectedDateKey: string | null;
	isBookable: (dateKey: string) => boolean;
	canGoBack: boolean;
	canGoForward: boolean;
	onSelectDate: (dateKey: string) => void;
	onShiftMonth: (delta: number) => void;
}

const DAY_BASE = 'mx-auto flex h-11 w-11 items-center justify-center rounded-full text-base transition-colors';

export function MonthCalendar(props: Props): JSX.Element {
	const cells = () => buildMonthGrid(props.year, props.monthIndex);

	const dayClass = (dateKey: string): string => {
		if (dateKey === props.selectedDateKey) return `${DAY_BASE} bg-brand font-bold text-white`;
		if (props.isBookable(dateKey)) {
			return `${DAY_BASE} bg-brand-soft font-bold text-brand hover:bg-brand-soft-hover`;
		}
		return `${DAY_BASE} cursor-default text-slate-400`;
	};

	return (
		<div>
			<div class="mb-6 flex items-center justify-center gap-6">
				<button
					type="button"
					aria-label="Previous month"
					disabled={!props.canGoBack}
					onClick={() => props.onShiftMonth(-1)}
					class="flex h-10 w-10 items-center justify-center rounded-full text-brand transition-colors enabled:bg-brand-soft enabled:hover:bg-brand-soft-hover disabled:text-slate-300"
				>
					<ChevronIcon direction="left" />
				</button>
				<span class="w-36 text-center text-ink">{fmtMonthHeading(props.year, props.monthIndex)}</span>
				<button
					type="button"
					aria-label="Next month"
					disabled={!props.canGoForward}
					onClick={() => props.onShiftMonth(1)}
					class="flex h-10 w-10 items-center justify-center rounded-full text-brand transition-colors enabled:bg-brand-soft enabled:hover:bg-brand-soft-hover disabled:text-slate-300"
				>
					<ChevronIcon direction="right" />
				</button>
			</div>
			<div class="grid grid-cols-7 gap-y-2" role="grid">
				<For each={WEEKDAY_LABELS}>
					{(label) => <div class="pb-2 text-center text-xs font-medium text-ink">{label}</div>}
				</For>
				<For each={cells()}>
					{(cell) => (
						<Show when={cell} fallback={<div />}>
							{(day) => (
								<button
									type="button"
									class={dayClass(day().dateKey)}
									disabled={!props.isBookable(day().dateKey)}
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
}
