import { For, type JSX } from 'solid-js';
import { GlobeIcon } from '@/components/ui/Icons';
import { getZoneOptions } from '@/utils/timezone';
import { fmtZoneLabel } from '@/utils/format';

interface Props {
	value: string;
	ownTimeZone: string;
	// The page's clock, so the label and availability never disagree about the time.
	now: Date;
	onChange: (timeZone: string) => void;
}

/* "Central European Summer Time (15:52)". A native <select> sits invisibly on
 * top of the label, so keyboard and mobile pickers work for free. */
export const TimeZonePicker = (props: Props): JSX.Element => {
	return (
		<div class="mt-8">
			<h4 class="mb-2 font-bold text-ink">Time zone</h4>
			<label class="relative inline-flex items-center gap-2 text-sm text-ink">
				<GlobeIcon />
				<span>{fmtZoneLabel(props.value, props.now)}</span>
				<span aria-hidden="true">▾</span>
				<select
					aria-label="Time zone"
					class="absolute inset-0 cursor-pointer opacity-0"
					value={props.value}
					onChange={(changeEvent) => props.onChange(changeEvent.currentTarget.value)}
				>
					<For each={getZoneOptions(props.ownTimeZone, props.value)}>
						{(zone) => <option value={zone}>{fmtZoneLabel(zone, props.now)}</option>}
					</For>
				</select>
			</label>
		</div>
	);
};
