// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    // Browser globals only through core/platform, so they can be replaced in
    // tests and in server rendering. `document` comes from inject(DOCUMENT).
    files: ['**/*.ts'],
    ignores: ['src/app/core/platform/**', '**/*.spec.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          globals: ['window', 'document', 'localStorage'].map((name) => ({
            name,
            message: 'Use the wrappers in core/platform or inject(DOCUMENT).',
          })),
          checkGlobalObject: true,
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [
      angular.configs.templateRecommended,
      angular.configs.templateAccessibility,
    ],
    rules: {},
  },
]);
