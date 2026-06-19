import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@nivara/contracts': resolve(__dirname, '../contracts/src/index.ts'),
      '@nivara/app': resolve(__dirname, '../app/src/index.ts'),
      '@nivara/preview': resolve(__dirname, '../preview/src/index.ts'),
      '@nivara/export': resolve(__dirname, '../export/src/index.ts'),
      '@nivara/providers': resolve(__dirname, '../providers/src/index.ts'),
    },
  },
  test: {
    include: ['tests/**/*.integration.test.ts'],
  },
});
