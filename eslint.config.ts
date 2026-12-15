import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import eslintReact from '@eslint-react/eslint-plugin'
import json from '@eslint/json'
import markdown from '@eslint/markdown'
import css from '@eslint/css'
import stylistic from '@stylistic/eslint-plugin'
import { defineConfig, globalIgnores } from 'eslint/config'
import { tailwind4 } from 'tailwind-csstree'

export default defineConfig([
  globalIgnores([
    '**/node_modules/**',
    '**/dist/**',
    '**/dist-electron/**',
    '**/.astro/**',
    '**/.vercel/**',
    '**/coverage/**',
    '**/.git/**'
  ]),
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended
    ],
    plugins: {
      '@stylistic': stylistic
    },
    rules: {
      'no-empty-pattern': 'off',
      '@stylistic/quotes': ['error', 'single'],
      '@stylistic/jsx-quotes': ['error', 'prefer-single'],
      '@stylistic/semi': ['error', 'never'],
      '@stylistic/comma-dangle': ['error', 'never'],
      '@stylistic/eol-last': ['error', 'always'],
      '@stylistic/space-before-function-paren': ['error', 'always'],
      '@typescript-eslint/consistent-type-imports': 'error'
    }
  },
  {
    files: ['src/**/*.{js,ts,jsx,tsx}'],
    extends: [eslintReact.configs['recommended-typescript']],
    languageOptions: {
      globals: globals.browser
    }
  },
  {
    files: [
      'electron/**/*.{js,ts,mjs,mts,cjs,cts}',
      'tests/**/*.{js,ts}',
      '*.config.{js,ts,mjs,mts,cjs,cts}'
    ],
    languageOptions: {
      globals: globals.node
    }
  },
  {
    files: ['**/*.json'],
    plugins: { json },
    language: 'json/json',
    extends: ['json/recommended']
  },
  {
    files: ['**/*.md'],
    plugins: { markdown },
    language: 'markdown/gfm',
    extends: ['markdown/recommended']
  },
  {
    files: ['**/*.css'],
    plugins: { css },
    language: 'css/css',
    extends: ['css/recommended'],
    languageOptions: {
      customSyntax: tailwind4
    }
  },
  {
    files: ['src/styles/global.css'],
    rules: {
      'css/no-invalid-at-rules': 'off',
      'css/no-invalid-properties': ['error', {
        allowUnknownVariables: true
      }],
      'css/use-baseline': ['error', {
        allowAtRules: ['property']
      }]
    }
  }
])
