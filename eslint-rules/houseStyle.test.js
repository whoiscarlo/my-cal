// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const eslint = new ESLint({ cwd: repoRoot });

// Runs the real project config on a sample, as if it were a file in src/.
const getRuleIds = async (code) => {
	const [result] = await eslint.lintText(code, { filePath: `${repoRoot}src/sample.ts` });
	return result.messages.map((message) => message.ruleId);
};

const BANNED = [
	['a function declaration', 'function add(value: number): number { return value + 1; }', 'no-restricted-syntax'],
	['a named short arrow', 'export const add = (value: number): number => value + 1;', 'no-restricted-syntax'],
	['a short arrow stored on an object', 'export const handlers = { add: (value: number): number => value + 1 };', 'no-restricted-syntax'],
	['an enum', 'export enum Color { Red }', 'no-restricted-syntax'],
	[
		'a helper taking a function through a type alias',
		'type Picker = (row: number) => number;\nexport const sumBy = (rows: number[], pick: Picker): number => { return rows.map(pick).length; };',
		'house/no-function-params',
	],
	[
		'a helper taking a function with a default',
		'export const run = (callback: () => void = () => {}): void => { callback(); };',
		'house/no-function-params',
	],
	[
		'a helper taking a function through destructuring',
		'export const run = ({ decide }: { decide: (value: number) => boolean }): boolean => { return decide(1); };',
		'house/no-function-params',
	],
	['a class of only static members', 'export class Helpers { static {} static make(): void {} }', 'house/no-static-only-class'],
];

const ALLOWED = [
	['a generator', 'export function* values(): Generator<number> { yield 1; }'],
	['a typed callback passed to .map', 'export const total = [(): number => { return 1; }].map((callback: () => number) => callback());'],
	[
		'a class with constructor fields and a static factory',
		"export class Thing { constructor(public name: string) {} static create(): Thing { return new Thing('demo'); } }",
	],
	['a component taking an event handler', 'export const Button = (props: { onClick: () => void }): number => { props.onClick(); return 1; };'],
	['a getter', 'export const box = { get size(): number { return 1; } };'],
];

describe('house style lint', () => {
	it.each(BANNED)('rejects %s', async (_label, code, ruleId) => {
		expect(await getRuleIds(code)).toContain(ruleId);
	});

	it.each(ALLOWED)('accepts %s', async (_label, code) => {
		expect(await getRuleIds(code)).toEqual([]);
	});

	it('reports a one-letter destructured name once, not twice', async () => {
		const ruleIds = await getRuleIds('declare const point: { x: number };\nexport const { x } = point;');
		expect(ruleIds.filter((ruleId) => ruleId === 'no-restricted-syntax')).toHaveLength(1);
	});
});
