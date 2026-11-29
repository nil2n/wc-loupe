import { resolve } from 'node:path';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  base: '/wc/loupe/',
  build: {
    outDir: 'dist-site/wc/loupe',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        reference: resolve(import.meta.dirname, 'reference.html'),
      },
    },
  },
  server: {
    headers: {
      'Cache-Control': 'no-store',
    },
  },
  fmt: {
    ignorePatterns: ['dist/**', 'dist-site/**'],
    singleQuote: true,
    semi: true,
    sortPackageJson: true,
  },
  lint: {
    ignorePatterns: ['dist/**', 'dist-site/**'],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.test.ts'],
  },
  pack: {
    entry: {
      loupe: 'src/index.ts',
    },
    format: ['esm', 'iife'],
    globalName: 'Loupe',
    dts: true,
    minify: true,
    sourcemap: true,
    clean: true,
    platform: 'browser',
  },
});
