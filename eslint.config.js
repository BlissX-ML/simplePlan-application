// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
	expoConfig,
	{
		ignores: ['dist/*'],
		rules: {
			indent: ['error', 'tab', { SwitchCase: 1 }],
			'react/jsx-wrap-multilines': ['error', {
				declaration: 'parens-new-line',
				assignment: 'parens-new-line',
				return: 'parens-new-line',
				arrow: 'parens-new-line',
				condition: 'parens-new-line',
				logical: 'parens-new-line',
				prop: 'parens-new-line',
			}],
			'react/jsx-max-props-per-line': ['error', { maximum: 1, when: 'always' }],
			'react/jsx-first-prop-new-line': ['error', 'multiline'],
			'react/jsx-indent': ['error', 'tab'],
			'react/jsx-indent-props': ['error', 'tab'],
			'react/jsx-closing-bracket-location': ['error', 'tag-aligned'],
		},
	},
	{
		files: ['src/components/**/*.styles.ts', 'src/components/date/styles.ts'],
		rules: {
			'no-trailing-spaces': 'error',
			'comma-dangle': ['error', 'always-multiline'],
			'object-curly-newline': ['error', { ObjectExpression: { multiline: true, minProperties: 1 }, ObjectPattern: { multiline: true } }],
			'object-property-newline': 'error',
		},
	},
]);
