import {
   defineConfig,
   globalIgnores }   from 'eslint/config';

import browser       from '@typhonjs-config/eslint-config/esm/2022/browser';
import node          from '@typhonjs-config/eslint-config/esm/2022/node';
import svelte        from '@typhonjs-config/eslint-config/svelte';

const noShadowOptions = {
   builtinGlobals: true,
   hoist: 'all',
   allow: ['document', 'event', 'isFinite', 'length', 'name', 'parent', 'status', 'top']
};

export default defineConfig(
   globalIgnores([
      '.dts/',
      '.github/',
      '.idea',
      '.vite-cache',
      '.vscode',
      'assets/',
      '_dist/'
   ]),
   browser,
   svelte,
   {
      name: 'no-shadow/javascript',
      files: ['**/*.{js,mjs}'],
      rules: { 'no-shadow': ['error', noShadowOptions] }
   },
   // TODO: Enable when full TS 7.1 / eslint support is enabled.
   // {
   //    name: 'no-shadow/typescript',
   //    files: ['**/*.{ts,mts,tsx,svelte}'],
   //    rules: {
   //       'no-shadow': 'off',
   //       '@typescript-eslint/no-shadow': ['error', noShadowOptions]
   //    }
   // },
   {
      name: 'build-config',
      files: ['vite.config.*', 'svelte.config.*', 'eslint.config.*'],
      extends: [node]
   }
);
