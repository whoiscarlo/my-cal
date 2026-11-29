import { defineConfig } from 'vitest/config';
import solid from 'vite-plugin-solid';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
	plugins: [solid()],
	resolve: {
		alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
		conditions: ['development', 'browser'],
	},
	test: {
		environment: 'jsdom',
		globals: true,
		setupFiles: ['./vitest.setup.ts'],
		include: ['src/**/*.{test,spec}.{ts,tsx}', 'eslint-rules/**/*.test.js'],
	},
});
