import { Router } from '@solidjs/router';
import { ErrorBoundary, onMount, Suspense, type JSX } from 'solid-js';
import { PRIMARY_FILL } from '@/constants/styles';
import { routes } from '@/routes.config';
import { reportError } from '@/utils/reportError';

interface PageErrorProps {
	error: unknown;
}

// Reports on mount, not while drawing, so one crash is logged once.
const PageError = (props: PageErrorProps): JSX.Element => {
	onMount(() => reportError('page crashed', props.error));
	return (
		<div class="flex min-h-screen items-center justify-center">
			<div class="max-w-md px-6 text-center">
				<h1 class="mb-2 text-xl font-semibold">Page failed to load</h1>
				<p class="mb-6 text-ink-muted">Something went wrong. Reload to try again.</p>
				<button
					type="button"
					onClick={() => window.location.reload()}
					class={`rounded-full px-6 py-2.5 ${PRIMARY_FILL}`}
				>
					Reload page
				</button>
			</div>
		</div>
	);
};

const LoadingFallback = (): JSX.Element => {
	return (
		<div class="flex min-h-screen items-center justify-center">
			<div class="h-10 w-10 animate-spin rounded-full border-b-2 border-brand" />
		</div>
	);
};

const App = (): JSX.Element => {
	return (
		<Router
			root={(props) => (
				<ErrorBoundary fallback={(error) => <PageError error={error} />}>
					<Suspense fallback={<LoadingFallback />}>{props.children}</Suspense>
				</ErrorBoundary>
			)}
		>
			{routes}
		</Router>
	);
};

export default App;
