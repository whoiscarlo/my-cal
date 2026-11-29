import { createSignal, For, onCleanup, type JSX } from 'solid-js';
import { GlobeIcon } from '@/components/ui/Icons';
import { getZoneOptions } from '@/utils/timezone';
import { fmtZoneLabel } from '@/utils/format';

interface Props {
	value: string;
	onChange: (timeZone: string) => void;
}

const CLOCK_TICK_MS = 30_000;

/* "Central European Summer Time (15:52)". A native <select> sits invisibly on
 * top of the label, so keyboard and mobile pickers work for free. */
export const TimeZonePicker = (props: Props): JSX.Element => {
	const [now, setNow] = createSignal(new Date());
	const timer = setInterval(() => setNow(new Date()), CLOCK_TICK_MS);
	onCleanup(() => clearInterval(timer));

	return (
		<div class="mt-8">
			<h4 class="mb-2 font-bold text-ink">Time zone</h4>
			<label class="relative inline-flex items-center gap-2 text-sm text-ink">
				<GlobeIcon />
				<span>{fmtZoneLabel(props.value, now())}</span>
				<span aria-hidden="true">▾</span>
				<select
					aria-label="Time zone"
					class="absolute inset-0 cursor-pointer opacity-0"
					value={props.value}
					onChange={(changeEvent) => props.onChange(changeEvent.currentTarget.value)}
				>
					<For each={getZoneOptions(props.value)}>
						{(zone) => <option value={zone}>{fmtZoneLabel(zone, now())}</option>}
					</For>
				</select>
			</label>
		</div>
	);
};
