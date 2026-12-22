// Os critérios de aceite do Aviso.md, um teste por critério, com o mesmo número.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { Aviso } from './Aviso';

describe('Aviso', () => {
  it('CA-AVISO.01 · o erro é lido na hora', () => {
    render(<Aviso tipo="erro" titulo="E-mail ou senha incorretos" />);
    expect(screen.getByRole('alert')).toHaveTextContent('E-mail ou senha incorretos');
  });

  it('CA-AVISO.02 · a informação não interrompe', () => {
    render(<Aviso titulo="Os leads do site entram sozinhos" />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('CA-AVISO.03 · lê o título e depois o texto', () => {
    render(<Aviso tipo="erro" titulo="Não deu para conectar">Confira a sua internet.</Aviso>);
    expect(screen.getByRole('alert')).toHaveTextContent('Não deu para conectarConfira a sua internet.');
  });

  it('CA-AVISO.04 · o ícone escolhido não é lido', () => {
    const { container } = render(<Aviso tipo="erro" icone="relogio" titulo="Acesso pausado" />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg.querySelector('path')!.getAttribute('d')).toMatch(/^M12 6v6h4\.5/);
  });

  it('CA-AVISO.05 · sem problemas de acessibilidade', async () => {
    const { container } = render(
      <div>
        <Aviso tipo="erro" titulo="E-mail ou senha incorretos">Confira e tente de novo.</Aviso>
        <Aviso titulo="Informação">Um texto.</Aviso>
      </div>,
    );
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
