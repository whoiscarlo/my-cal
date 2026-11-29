import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@solidjs/testing-library';
import { MonthCalendar } from './MonthCalendar';

const BOOKABLE = new Set(['2026-06-08', '2026-06-09', '2026-06-10', '2026-06-11', '2026-06-12']);

const renderCalendar = (onSelectDate = vi.fn()) => {
	return render(() => (
		<MonthCalendar
			month={{ year: 2026, monthIndex: 5 }}
			selectedDateKey="2026-06-10"
			bookableDateKeys={BOOKABLE}
			canGoBack={false}
			canGoForward={true}
			onSelectDate={onSelectDate}
			onShiftMonth={vi.fn()}
		/>
	));
};

describe('MonthCalendar', () => {
	it('fills the selected day solid blue', () => {
		const { getByLabelText } = renderCalendar();
		expect(getByLabelText('2026-06-10').className).toContain('bg-brand ');
	});

	it('disables days that are not bookable', () => {
		const { getByLabelText } = renderCalendar();
		expect(getByLabelText('2026-06-20')).toBeDisabled();
	});

	it('reports the clicked day', () => {
		const onSelectDate = vi.fn();
		const { getByLabelText } = renderCalendar(onSelectDate);
		fireEvent.click(getByLabelText('2026-06-11'));
		expect(onSelectDate).toHaveBeenCalledWith('2026-06-11');
	});
});
