import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@solidjs/testing-library';
import { createMemoryHistory, MemoryRouter, Route } from '@solidjs/router';
import ConfirmPage from './confirm';

const MONDAY_MORNING = new Date('2026-10-12T06:00:00Z'); // 08:00 Berlin
const OFFERED_START = '2026-10-12T15:00:00.000Z'; // 17:00 Berlin

const renderConfirm = (start: string) => {
	const history = createMemoryHistory();
	history.set({ value: `/confirm?start=${encodeURIComponent(start)}&tz=Europe%2FBerlin` });
	return render(() => (
		<MemoryRouter history={history}>
			<Route path="/confirm" component={ConfirmPage} />
		</MemoryRouter>
	));
};

describe('ConfirmPage', () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['Date'] });
		vi.setSystemTime(MONDAY_MORNING);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('shows both field errors when the empty form is sent', async () => {
		const { findByRole, getByText } = renderConfirm(OFFERED_START);
		fireEvent.click(await findByRole('button', { name: 'Schedule Event' }));
		expect(getByText('Please enter your name.')).toBeInTheDocument();
		expect(getByText('Please enter a valid email address.')).toBeInTheDocument();
	});

	it('schedules once both fields are valid', async () => {
		const { findByRole, getByLabelText, findByText } = renderConfirm(OFFERED_START);
		await findByRole('button', { name: 'Schedule Event' });
		fireEvent.input(getByLabelText('Name *'), { target: { value: 'Sam Lee' } });
		fireEvent.input(getByLabelText('Email *'), { target: { value: 'sam@example.com' } });
		fireEvent.click(await findByRole('button', { name: 'Schedule Event' }));
		expect(await findByText('You are scheduled')).toBeInTheDocument();
		expect(await findByText(/sam@example.com/)).toBeInTheDocument();
	});

	it('refuses a time that is not offered', async () => {
		const { findByText } = renderConfirm('2020-01-01T10:00:00.000Z');
		expect(await findByText('That time is not available any more.')).toBeInTheDocument();
	});
});
