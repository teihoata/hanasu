import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  // android/ and ios/ hold generated native projects once the native stage adds them.
  { ignores: ['dist', 'output', 'coverage', 'test-results', 'android', 'ios'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  { files: ['src/web/**/*.{ts,tsx}'], ...reactHooks.configs.flat.recommended },
);
