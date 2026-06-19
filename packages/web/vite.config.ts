import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@nivara/contracts': resolve(__dirname, '../contracts/src/index.ts'),
      '@nivara/preview': resolve(__dirname, '../preview/src/index.ts'),
    },
  },
});
