// Prepara os testes: os comparadores do jest-dom (toBeVisible, toHaveAccessibleName…) e a limpeza entre um teste e outro.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());

// O Radix (a Selecao e o MenuSuspenso) usa o que o jsdom não tem: a captura do ponteiro, o scrollIntoView e o ResizeObserver.
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
}
if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};
if (!globalThis.ResizeObserver)
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
