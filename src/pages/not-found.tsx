import type { JSX } from 'solid-js';
import { A } from '@solidjs/router';
import { PATHS } from '@/constants/navigation';

const NotFoundPage = (): JSX.Element => {
	return (
		<div class="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6">
			<div class="text-xs font-semibold tracking-widest text-brand uppercase">404</div>
			<h1 class="mt-2 text-3xl font-bold tracking-tight text-ink">Page not found</h1>
			<p class="mt-4 text-sm text-ink-muted">The page you were looking for does not exist.</p>
			<A href={PATHS.BOOKING} class="mt-6 text-sm font-semibold text-brand hover:underline">
				Back to booking
			</A>
		</div>
	);
};

export default NotFoundPage;
