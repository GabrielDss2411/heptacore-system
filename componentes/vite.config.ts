// O manual do design system: `npm run manual` abre ao vivo, e `npm run manual:gerar` grava um HTML só
// (com as fontes e o logo dentro), que o ferramentas/gravar-manual.mjs leva para 3-design/componentes/design-system.html.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { resolve } from 'node:path';

export default defineConfig({
  root: 'manual',
  plugins: [react(), viteSingleFile()],
  server: { fs: { allow: [resolve(import.meta.dirname, '..')] } },
  build: {
    outDir: resolve(import.meta.dirname, '.manual-gerado'),
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
  },
  test: {
    root: '.',
    environment: 'jsdom',
    globals: true,
    setupFiles: ['testes/preparar.ts'],
    include: ['src/**/*.test.tsx'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
