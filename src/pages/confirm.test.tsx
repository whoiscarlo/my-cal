import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@solidjs/testing-library';
import { createMemoryHistory, MemoryRouter, Route } from '@solidjs/router';
import { PATHS, SEARCH_KEYS } from '@/constants/navigation';
import ConfirmPage from './confirm';

const MONDAY_MORNING = new Date('2026-10-12T06:00:00Z'); // 08:00 Berlin
const OFFERED_START = '2026-10-12T15:00:00.000Z'; // 17:00 Berlin
const NOT_AVAILABLE = 'That time is not available any more.';

const renderConfirm = (start: string) => {
	const params = new URLSearchParams({ [SEARCH_KEYS.START]: start, [SEARCH_KEYS.TIME_ZONE]: 'Europe/Berlin' });
	const history = createMemoryHistory();
	history.set({ value: `${PATHS.CONFIRM}?${params.toString()}` });
	return render(() => (
		<MemoryRouter history={history}>
			<Route path={PATHS.CONFIRM} component={ConfirmPage} />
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

	it('refuses a time in the past', async () => {
		const { findByText } = renderConfirm('2020-01-01T10:00:00.000Z');
		expect(await findByText(NOT_AVAILABLE)).toBeInTheDocument();
	});

	it('refuses a time the host never offers', async () => {
		const { findByText } = renderConfirm('2026-10-12T08:00:00.000Z');
		expect(await findByText(NOT_AVAILABLE)).toBeInTheDocument();
	});

	it('refuses at submit when the form sat open past the notice cutoff', async () => {
		const { findByRole, getByLabelText, findByText } = renderConfirm(OFFERED_START);
		await findByRole('button', { name: 'Schedule Event' });
		fireEvent.input(getByLabelText('Name *'), { target: { value: 'Sam Lee' } });
		fireEvent.input(getByLabelText('Email *'), { target: { value: 'sam@example.com' } });
		vi.setSystemTime(new Date('2026-10-12T11:30:00Z')); // 13:30 Berlin, 17:00 is now 3.5h away
		fireEvent.click(await findByRole('button', { name: 'Schedule Event' }));
		expect(await findByText(NOT_AVAILABLE)).toBeInTheDocument();
	});
});
