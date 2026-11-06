'use strict';

const { defineConfig, globalIgnores } = require('eslint/config');
const js = require('@eslint/js');
const tseslint = require('typescript-eslint');
const playwright = require('eslint-plugin-playwright');

module.exports = defineConfig([
  globalIgnores(['reports/**']),

  // Non-type-checked preset: `npm run typecheck` already does the type-aware pass.
  {
    files: ['pages/**/*.ts', 'tests/**/*.ts', 'fixtures/**/*.ts', 'reporters/**/*.ts', 'utils/**/*.ts', 'config/**/*.ts', 'examples/**/*.ts', 'playwright.config.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
  },

  // Playwright rules only where the Page/Locator/test API is used.
  {
    files: ['tests/**/*.ts', 'pages/**/*.ts', 'fixtures/**/*.ts', 'examples/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      // Raised from "warn" so an undocumented skip fails CI. Intentional skips
      // carry an eslint-disable comment with the reason at the call site.
      'playwright/no-skipped-test': 'error',
    },
  },
]);
