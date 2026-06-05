import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@config': path.resolve(__dirname, 'config'),
      '@core': path.resolve(__dirname, 'core'),
      '@models': path.resolve(__dirname, 'models'),
      '@services': path.resolve(__dirname, 'services'),
      '@ui': path.resolve(__dirname, 'ui'),
      '@resources': path.resolve(__dirname, 'resources'),
      '@utils': path.resolve(__dirname, 'utils'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  test: {
    include: ['tests/**/*.ts'],
    exclude: ['tests/index.ts'],
    environment: 'jsdom',
    globals: true,
  },
});
