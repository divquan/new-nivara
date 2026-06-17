import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@nivara/contracts': resolve(__dirname, '../contracts/src/index.ts'),
    },
  },
  test: {
    include: ['tests/**/*.integration.test.ts'],
    testTimeout: 30000,
  },
});
