// Os critérios de aceite do BarraDeParte.md, um teste por critério, com o mesmo número.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { BarraDeParte } from './BarraDeParte';

describe('BarraDeParte', () => {
  it('CA-BARRADEPARTE.01 · mostra o nome, o detalhe, o valor e a porcentagem arredondada em texto', () => {
    const { container } = render(<BarraDeParte rotulo="Impostos" valor="R$ 1.022,40" parte={42.1} detalhe="1 lançamento" />);
    expect(screen.getByText('Impostos')).toBeInTheDocument();
    expect(screen.getByText('1 lançamento')).toBeInTheDocument();
    expect(container.querySelector('.valor')).toHaveTextContent('R$ 1.022,40 · 42%');
  });

  it('CA-BARRADEPARTE.02 · o trilho fica na proporção da parte, entre 0 e 100', () => {
    const { container, rerender } = render(<BarraDeParte rotulo="Estrutura" valor="R$ 450,00" parte={18.5} />);
    expect(container.querySelector<HTMLElement>('.cheio')!.style.width).toBe('18.5%');
    rerender(<BarraDeParte rotulo="Estrutura" valor="R$ 450,00" parte={130} />);
    expect(container.querySelector<HTMLElement>('.cheio')!.style.width).toBe('100%');
  });

  it('CA-BARRADEPARTE.03 · a parte menor que 1% aparece como "<1%"', () => {
    const { container } = render(<BarraDeParte rotulo="Outras saídas" valor="R$ 12,00" parte={0.4} />);
    expect(container.querySelector('.valor')).toHaveTextContent('R$ 12,00 · <1%');
  });

  it('CA-BARRADEPARTE.04 · sem problemas de acessibilidade', async () => {
    const { container } = render(<ul><li><BarraDeParte rotulo="Impostos" valor="R$ 1.022,40" parte={42} /></li></ul>);
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
