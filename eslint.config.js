import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import houseStyle from './eslint-rules/houseStyle.js';

/* Checks every part of ~/.claude/rules/typescript/house-style.md and
 * arrow-functions.md a linter can see without type information. Rules that
 * need a selector live here; the rest are in eslint-rules/houseStyle.js. */

const NAMED_SHORT_ARROW =
	':matches(VariableDeclarator, PropertyDefinition, Property, VariableDeclarator > TSAsExpression, VariableDeclarator > TSSatisfiesExpression) > ArrowFunctionExpression[expression=true]';

const HOUSE_STYLE_BANS = [
	// Generators (`function*`) have no arrow form, so they stay (arrow-functions.md).
	{ selector: 'FunctionDeclaration:not([generator=true])', message: 'Use a const arrow function (arrow-functions.md).' },
	{
		// Class methods, getters, setters and generators have no arrow form, so they stay.
		selector:
			'FunctionExpression:not([generator=true], MethodDefinition > FunctionExpression, Property[kind=/^(get|set)$/] > FunctionExpression, Property[method=true] > FunctionExpression)',
		message: 'Use a const arrow function, not `function` (arrow-functions.md).',
	},
	{ selector: NAMED_SHORT_ARROW, message: 'A named arrow function needs a block body with `return` (arrow-functions.md).' },
	{ selector: 'TSEnumDeclaration', message: 'No enums: use a string union plus a Record (house-style.md).' },
	{ selector: 'TSTypeParameter > Identifier[name=/^.$/]', message: 'No single-letter type names (house-style.md).' },
	// `.value` only: a shorthand property's key and value are separate nodes, which reported every name twice.
	{ selector: 'ObjectPattern > Property[shorthand=true] > Identifier.value[name=/^.$/]', message: 'No single-letter names (house-style.md).' },
];

export default defineConfig(
	{ ignores: ['dist', 'node_modules'] },
	{
		files: ['**/*.{ts,tsx}'],
		extends: [tseslint.configs.base],
		plugins: { '@typescript-eslint': tseslint.plugin, house: houseStyle },
		rules: {
			'no-restricted-syntax': ['error', ...HOUSE_STYLE_BANS],
			'house/no-dashes': 'error',
			'house/no-static-only-class': 'error',
			'house/no-function-params': 'error',
			'id-length': ['error', { min: 2, properties: 'never' }],
			'@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
			// `as const` stays allowed; `as SomeType` on outside data must go through a parse function.
			'@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
			'@typescript-eslint/no-explicit-any': 'error',
			'no-console': 'error',
			'prefer-const': 'error',
		},
	},
	{
		files: ['eslint.config.js', 'eslint-rules/**/*.js', 'scripts/**/*.js'],
		plugins: { house: houseStyle },
		rules: { 'house/no-dashes': 'error' },
	},
);
