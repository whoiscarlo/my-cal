/* shortcut: page crashes go to the browser console only. Send them to an error
 * service here once one exists; every caller already goes through this. */
export const reportError = (context: string, error: unknown): void => {
	// eslint-disable-next-line no-console -- the one sanctioned log until an error service exists
	console.error(`[calendly] ${context}`, error);
};
