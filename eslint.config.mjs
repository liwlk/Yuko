import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import jsxA11yX from 'eslint-plugin-jsx-a11y-x';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist/**', '.astro/**', 'node_modules/**', 'playwright-report/**', 'test-results/**']),

  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs['flat/recommended'].map((cfg) =>
    cfg.rules && !cfg.files ? { ...cfg, files: ['**/*.astro', '*.astro'] } : cfg
  ),
  ...astro.configs['flat/jsx-a11y-recommended'].map((cfg) =>
    cfg.rules && !cfg.files ? { ...cfg, files: ['**/*.astro', '*.astro'] } : cfg
  ),
  {
    ...jsxA11yX.configs.recommended,
    files: ['**/*.{jsx,tsx}'],
  },
  {
    ...reactHooks.configs.flat.recommended,
    files: ['src/**/*.{js,jsx,ts,tsx}'],
    ignores: ['**/*.astro/*.js', '**/*.astro/*.ts', '*.astro/*.js', '*.astro/*.ts'],
  },
  {
    rules: {
      'no-var': 'error',
      'prefer-const': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
    },
  },
  {
    files: ['**/*.astro', '*.astro'],
    rules: {
      'astro/jsx-a11y/no-redundant-roles': 'error',
      'astro/jsx-a11y/no-interactive-element-to-noninteractive-role': 'error',
    },
  },
  {
    files: ['**/*.{jsx,tsx}'],
    rules: {
      'jsx-a11y-x/no-noninteractive-element-interactions': 'error',
      'jsx-a11y-x/click-events-have-key-events': 'error',
      'react-hooks/set-state-in-effect': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
]);
