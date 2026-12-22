// Antes de cada teste: os comparadores do jest-dom (toBeInTheDocument, toHaveAccessibleName...) e a limpeza da tela.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// o login dos testes é o servidor falso, e nunca o Supabase de verdade
vi.mock('../src/servidor/acesso', () => import('./servidor-falso'));
// os dados também: a carteira e o suporte dos testes são os dados de exemplo do app (src/dados/)
vi.mock('../src/servidor/carteira', () => import('./servidor-falso-carteira'));
vi.mock('../src/servidor/suporte', () => import('./servidor-falso-suporte'));
// o dia dos dados de exemplo: 05/12/2026, meio-dia em Brasília (a carteira usa o dia de hoje, src/carteira/regras.ts)
vi.setSystemTime(new Date('2026-12-05T15:00:00Z'));

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

// O jsdom não tem o matchMedia, que o menu lateral e o mosaico usam: aqui, a tela é sempre a do computador.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({ matches: false, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }) as MediaQueryList;
}

// O jsdom não tem o showModal e o close do <dialog>: aqui, abrir liga o atributo open, e fechar tira e avisa o onClose.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
  // o Esc dentro do diálogo fecha, como no navegador
  document.addEventListener('keydown', (e) => {
    // o Esc que a lista da Selecao ou o MenuSuspenso já usou para fechar não fecha o diálogo
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const aberto = [...document.querySelectorAll('dialog[open]')].pop() as HTMLDialogElement | undefined;
    aberto?.close();
  });
}

// O Radix (a Selecao e o MenuSuspenso da biblioteca) usa o que o jsdom não tem: a captura do ponteiro, o scrollIntoView e o ResizeObserver.
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
}
if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};
if (!globalThis.ResizeObserver)
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
