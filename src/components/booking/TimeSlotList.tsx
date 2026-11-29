import { For, Show, type JSX } from 'solid-js';
import { PRIMARY_FILL } from '@/constants/styles';
import { fmtDayHeading, fmtTime } from '@/utils/format';

interface Props {
	dateKey: string;
	slots: readonly Date[];
	timeZone: string;
	selectedSlot: Date | null;
	onSelectSlot: (slot: Date) => void;
	onConfirmSlot: (slot: Date) => void;
}

/* Right column. Clicking a time splits it into "time | Next", like Calendly,
 * so a stray click never books anything. */
export const TimeSlotList = (props: Props): JSX.Element => {
	const isSelected = (slot: Date): boolean => {
		return props.selectedSlot?.getTime() === slot.getTime();
	};

	return (
		<div class="flex flex-col gap-3">
			<h3 class="text-ink">{fmtDayHeading(props.dateKey)}</h3>
			<div class="flex items-center justify-center gap-2 rounded-md bg-slate-50 py-2 text-sm text-ink-muted">
				<span class="h-2 w-2 rounded-full bg-available" />
				times you're available
			</div>
			<div class="flex max-h-[26rem] flex-col gap-3 overflow-y-auto pr-1">
				<For each={props.slots} fallback={<p class="text-sm text-ink-muted">No times left on this day.</p>}>
					{(slot) => (
						<Show
							when={isSelected(slot)}
							fallback={
								<button
									type="button"
									onClick={() => props.onSelectSlot(slot)}
									class="flex h-13 items-center justify-center gap-2 rounded-md border border-brand/50 font-bold text-brand transition-colors hover:border-2 hover:border-brand"
								>
									<span class="h-2 w-2 rounded-full bg-available" />
									{fmtTime(slot, props.timeZone)}
								</button>
							}
						>
							<div class="grid h-13 grid-cols-2 gap-2">
								<div class="flex items-center justify-center rounded-md bg-slate-500 font-bold text-white">
									{fmtTime(slot, props.timeZone)}
								</div>
								<button
									type="button"
									onClick={() => props.onConfirmSlot(slot)}
									class={`rounded-md ${PRIMARY_FILL}`}
								>
									Next
								</button>
							</div>
						</Show>
					)}
				</For>
			</div>
		</div>
	);
};
