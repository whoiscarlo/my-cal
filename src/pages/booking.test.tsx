import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@solidjs/testing-library';
import { createMemoryHistory, MemoryRouter, Route } from '@solidjs/router';
import { PATHS } from '@/constants/navigation';
import BookingPage, { CLOCK_TICK_MS } from './booking';

const renderBooking = () => {
	const history = createMemoryHistory();
	history.set({ value: PATHS.BOOKING });
	return render(() => (
		<MemoryRouter history={history}>
			<Route path={PATHS.BOOKING} component={BookingPage} />
		</MemoryRouter>
	));
};

describe('BookingPage clock', () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('keeps keyboard focus on a time button when the clock ticks', async () => {
		vi.setSystemTime(new Date('2026-11-30T06:00:00Z')); // Mon 07:00 Berlin
		const { findByLabelText, getByRole } = renderBooking();
		fireEvent.click(await findByLabelText('2026-11-30'));
		const button = getByRole('button', { name: '19:00' });
		button.focus();
		await vi.advanceTimersByTimeAsync(CLOCK_TICK_MS);
		expect(document.activeElement).toBe(button);
	});

	it('drops a slot once it passes the notice cutoff', async () => {
		vi.setSystemTime(new Date('2026-11-30T11:50:00Z')); // 12:50 Berlin, 17:00 is 4h10 away
		const { findByLabelText, queryByRole } = renderBooking();
		fireEvent.click(await findByLabelText('2026-11-30'));
		expect(queryByRole('button', { name: '17:00' })).toBeInTheDocument();
		await vi.advanceTimersByTimeAsync(CLOCK_TICK_MS * 21); // 13:00:30 Berlin, 17:00 is under 4h away
		expect(queryByRole('button', { name: '17:00' })).not.toBeInTheDocument();
		expect(queryByRole('button', { name: '17:30' })).toBeInTheDocument();
	});

	it('moves to the new month when a left-open tab crosses midnight', async () => {
		vi.setSystemTime(new Date('2026-11-30T22:50:00Z')); // 23:50 Berlin, Nov 30
		const { findByText } = renderBooking();
		expect(await findByText('November 2026')).toBeInTheDocument();
		await vi.advanceTimersByTimeAsync(CLOCK_TICK_MS * 30); // 00:05 Berlin, Dec 1
		expect(await findByText('December 2026')).toBeInTheDocument();
	});

	it('stays on next month when a left-open tab crosses into it', async () => {
		vi.setSystemTime(new Date('2026-11-30T22:50:00Z')); // 23:50 Berlin, Nov 30
		const { findByLabelText, findByText, queryByText } = renderBooking();
		fireEvent.click(await findByLabelText('Next month'));
		expect(await findByText('December 2026')).toBeInTheDocument();
		await vi.advanceTimersByTimeAsync(CLOCK_TICK_MS * 30); // 00:05 Berlin, Dec 1
		expect(await findByText('December 2026')).toBeInTheDocument();
		expect(queryByText('January 2027')).not.toBeInTheDocument();
	});

	it('says why a time vanished when it closed between clock ticks', async () => {
		vi.setSystemTime(new Date('2026-11-30T11:59:50Z')); // 12:59:50 Berlin, 17:00 is just over 4h away
		const { findByLabelText, findByRole, findByText, queryByRole } = renderBooking();
		fireEvent.click(await findByLabelText('2026-11-30'));
		fireEvent.click(await findByRole('button', { name: '17:00' }));
		vi.setSystemTime(new Date('2026-11-30T12:00:05Z')); // past the cutoff, before the next tick
		fireEvent.click(await findByRole('button', { name: 'Next' }));
		expect(await findByText('That time just closed. Please pick another.')).toBeInTheDocument();
		expect(queryByRole('button', { name: '17:00' })).not.toBeInTheDocument();
		expect(queryByRole('button', { name: '17:30' })).toBeInTheDocument();
	});
});
