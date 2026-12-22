// Os critérios de aceite do Link.md, um teste por critério, com o mesmo número.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { Link } from './Link';

describe('Link', () => {
  it('CA-LINK.01 · é um <a> com o href, e o nome é o texto', () => {
    render(<Link href="/senha-pedir">Criar uma senha nova</Link>);
    expect(screen.getByRole('link', { name: 'Criar uma senha nova' })).toHaveAttribute('href', '/senha-pedir');
  });

  it('CA-LINK.02 · em outra aba, ganha o rel de segurança', () => {
    render(<Link href="/contrato.pdf" target="_blank">Abrir o contrato</Link>);
    expect(screen.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('CA-LINK.03 · o tamanho nota usa a classe nota', () => {
    render(<Link href="/" tamanho="nota">Início</Link>);
    expect(screen.getByRole('link')).toHaveClass('nota');
  });

  it('CA-LINK.04 · sem problemas de acessibilidade', async () => {
    const { container } = render(
      <p>
        <Link href="/a">Ver a proposta</Link> e <Link href="/b" tamanho="nota">ver o contrato</Link>
      </p>,
    );
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
