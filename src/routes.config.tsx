import type { RouteDefinition } from '@solidjs/router';
import { PATHS } from '@/constants/navigation';
import { BookingPage, ConfirmPage, NotFoundPage } from '@/routes.lazy';

export const routes: RouteDefinition[] = [
	{ path: PATHS.BOOKING, component: BookingPage },
	{ path: PATHS.CONFIRM, component: ConfirmPage },
	{ path: '*', component: NotFoundPage },
];
