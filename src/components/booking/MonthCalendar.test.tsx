import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@solidjs/testing-library';
import { MonthCalendar } from './MonthCalendar';

const renderCalendar = (onSelectDate = vi.fn()) =>
	render(() => (
		<MonthCalendar
			year={2026}
			monthIndex={5}
			selectedDateKey="2026-06-10"
			isBookable={(dateKey) => dateKey <= '2026-06-12'}
			canGoBack={false}
			canGoForward={true}
			onSelectDate={onSelectDate}
			onShiftMonth={vi.fn()}
		/>
	));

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
