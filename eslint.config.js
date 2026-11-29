import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

/* Checks every part of ~/.claude/rules/typescript/house-style.md a linter can
 * see without type information. Dashes are matched by code point (2013, 2014)
 * so this file stays free of them. */
const HOUSE_STYLE_BANS = [
	{ selector: 'FunctionDeclaration', message: 'Use a const arrow function (arrow-functions.md).' },
	{ selector: 'FunctionExpression:not(MethodDefinition > FunctionExpression)', message: 'Use a const arrow function, not `function` (arrow-functions.md).' },
	{
		selector: 'VariableDeclarator > ArrowFunctionExpression[expression=true]',
		message: 'A named arrow function needs a block body with `return` (arrow-functions.md).',
	},
	{ selector: 'TSEnumDeclaration', message: 'No enums: use a string union plus a Record (house-style.md).' },
	{ selector: 'MethodDefinition[static=true]', message: 'No static-method classes: export plain functions (house-style.md).' },
	{ selector: 'TSTypeParameter > Identifier[name=/^.$/]', message: 'No single-letter type names (house-style.md).' },
	{ selector: 'Literal[value=/[\\u2013\\u2014]/]', message: 'No em or en dash in text (house-style.md).' },
	{ selector: 'TemplateElement[value.raw=/[\\u2013\\u2014]/]', message: 'No em or en dash in text (house-style.md).' },
	{ selector: 'JSXText[value=/[\\u2013\\u2014]/]', message: 'No em or en dash in text (house-style.md).' },
];

export default defineConfig(
	{ ignores: ['dist', 'node_modules'] },
	{
		files: ['**/*.{ts,tsx}'],
		extends: [tseslint.configs.base],
		plugins: { '@typescript-eslint': tseslint.plugin },
		rules: {
			'no-restricted-syntax': ['error', ...HOUSE_STYLE_BANS],
			'id-length': ['error', { min: 2, properties: 'never' }],
			'@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
			'@typescript-eslint/no-explicit-any': 'error',
			'no-console': 'error',
			'prefer-const': 'error',
		},
	},
);
