const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-plugin-prettier/recommended');
const { readFileSync } = require('node:fs');

// 明确读取项目自己的格式配置，避免编辑器缓存了另一套 Prettier 选项。
const prettierOptions = JSON.parse(
	readFileSync(require.resolve('./.prettierrc'), 'utf8'),
);

module.exports = defineConfig([
	expoConfig,
	prettierConfig,
	{
		ignores: ['dist/*', '.expo/**'],
		rules: {
			// 格式建议不阻止运行，保存时由现有的 ESLint 自动修复。
			'prettier/prettier': ['warn', prettierOptions, { usePrettierrc: false }],
		},
	},
]);
