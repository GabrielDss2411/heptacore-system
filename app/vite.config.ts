// O sistema em React. `npm run abrir` abre ao vivo; `npm run gerar` grava o site em dist/.
// A biblioteca de componentes vem da pasta ao lado (../componentes/src), pelo nome @heptacore/componentes, e o React é um só
// (o deste app), mesmo quando o arquivo da biblioteca procura o dele.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
// o repositório comercial, ao lado deste: os documentos (o contrato, a proposta, os e-mails) que o sistema abre
const comercial = resolve(raiz, '..', 'comercial');

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@heptacore/componentes': resolve(raiz, 'componentes/src/index.ts') },
    // o React e o Radix (da Selecao e do MenuSuspenso da biblioteca) vêm do node_modules deste app, para haver um React só
    dedupe: ['react', 'react-dom', '@radix-ui/react-select', '@radix-ui/react-dropdown-menu'],
  },
  // no computador, o Vite serve os arquivos do comercial pelo /@fs/; na stack, os documentos vêm do armazenamento
  define: { __COMERCIAL__: JSON.stringify('/@fs/' + comercial.split(String.fromCharCode(92)).join('/')) },
  server: { port: 5180, fs: { allow: [raiz, comercial] } },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['testes/preparar.ts'],
    include: ['src/**/*.test.tsx'],
  },
});
