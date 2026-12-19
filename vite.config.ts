/// <reference types="vitest" />
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    target: 'es2022',
    sourcemap: true,
    // three.js minificado pesa ~680 kB; va en su propio chunk cacheable (ver docs/adr/0002)
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        // three y su ecosistema cambian poco: van en su propio chunk para aprovechar la caché
        // react va aparte para que el primer render (pantalla de carga) no espere a three.js
        manualChunks: (id) => {
          if (!id.includes('node_modules')) return undefined;
          if (/[\\/]three[\\/]/.test(id)) return 'three';
          if (
            id.includes('@react-three') ||
            id.includes('its-fine') ||
            id.includes('react-reconciler') ||
            id.includes('suspend-react')
          )
            return 'r3f';
          return 'vendor';
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/main.tsx', 'src/features/room/scene/**'],
      thresholds: { lines: 80, functions: 80, branches: 75, statements: 80 },
    },
  },
});
