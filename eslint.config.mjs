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
    files: ['**/*.astro/*.ts', '*.astro/*.ts', '**/*.astro/*.js', '*.astro/*.js'],
    rules: {
      // TODO(M2): set to error after BaseLayout.astro <script is:inline> refactor (const/let)
      'no-var': 'warn',
    },
  },
  {
    files: ['**/*.astro', '*.astro'],
    rules: {
      // TODO(M4): set to error after M2-M4 refactor (manual.astro:52-60 CONTROL_TABLE <dl> migration)
      'astro/jsx-a11y/no-redundant-roles': 'warn',
      // TODO(M4): set to error after M2-M4 refactor (manual.astro:60 <td role="cell"> CONTROL_TABLE <dl> migration)
      'astro/jsx-a11y/no-interactive-element-to-noninteractive-role': 'warn',
    },
  },
  {
    files: ['**/*.{jsx,tsx}'],
    rules: {
      // TODO(M4): set to error after M2-M4 refactor (YukoContinuityStage.tsx:959-970 <article onClick>)
      'jsx-a11y-x/no-noninteractive-element-interactions': 'warn',
      // TODO(M4): set to error after M2-M4 refactor (YukoContinuityStage.tsx:959-970 <article onClick>)
      'jsx-a11y-x/click-events-have-key-events': 'warn',
      // TODO(M4): set to error after M2-M4 refactor (mount/DOM-sync setState across M2-M4 components)
      'react-hooks/set-state-in-effect': 'warn',
      // TODO(M4): set to error after M2-M4 refactor (YukoOrderSimulator.tsx:782-786 copyOrderToClipboard deps)
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
]);
