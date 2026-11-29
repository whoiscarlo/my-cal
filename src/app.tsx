import { Router } from '@solidjs/router';
import { ErrorBoundary, Suspense, type Component } from 'solid-js';
import { routes } from '@/routes.config';

const PageError: Component<{ reset: () => void }> = (props) => (
	<div class="flex min-h-screen items-center justify-center">
		<div class="max-w-md px-6 text-center">
			<h1 class="mb-2 text-xl font-semibold">Page failed to load</h1>
			<p class="mb-6 text-ink-muted">Something went wrong. Reload to try again.</p>
			<button
				type="button"
				onClick={() => window.location.reload()}
				class="rounded-full bg-brand px-6 py-2.5 font-semibold text-white transition-colors hover:bg-brand-hover"
			>
				Reload page
			</button>
		</div>
	</div>
);

const LoadingFallback: Component = () => (
	<div class="flex min-h-screen items-center justify-center">
		<div class="h-10 w-10 animate-spin rounded-full border-b-2 border-brand" />
	</div>
);

const App: Component = () => (
	<Router
		root={(props) => (
			<ErrorBoundary fallback={(_err, reset) => <PageError reset={reset} />}>
				<Suspense fallback={<LoadingFallback />}>{props.children}</Suspense>
			</ErrorBoundary>
		)}
	>
		{routes}
	</Router>
);

export default App;
