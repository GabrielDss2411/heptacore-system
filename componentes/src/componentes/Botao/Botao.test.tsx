// Os critérios de aceite do Botao.md, um teste por critério, com o mesmo número.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { Botao } from './Botao';

describe('Botao', () => {
  it('CA-BOTAO.01 · sem variante, é de contorno', () => {
    render(<Botao>Cancelar</Botao>);
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveClass('contorno');
  });

  it('CA-BOTAO.02 · dentro de um formulário, sem type, não envia', async () => {
    const enviar = vi.fn();
    render(
      <form onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <Botao>Mostrar mais</Botao>
      </form>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(enviar).not.toHaveBeenCalled();
  });

  it('CA-BOTAO.03 · com type="submit", envia o formulário', async () => {
    const enviar = vi.fn();
    render(
      <form onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <Botao variante="principal" type="submit">Entrar</Botao>
      </form>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(enviar).toHaveBeenCalledOnce();
  });

  it('CA-BOTAO.04 · carregando, não aceita outro clique', async () => {
    const clique = vi.fn();
    render(<Botao variante="principal" carregando textoCarregando="Entrando…" onClick={clique}>Entrar</Botao>);
    const botao = screen.getByRole('button', { name: 'Entrando…' });
    expect(botao).toBeDisabled();
    expect(botao).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(botao);
    expect(clique).not.toHaveBeenCalled();
  });

  it('CA-BOTAO.05 · com href, é um link com o mesmo visual', () => {
    render(<Botao href="/contratos/1">Abrir o contrato</Botao>);
    const link = screen.getByRole('link', { name: 'Abrir o contrato' });
    expect(link).toHaveAttribute('href', '/contratos/1');
    expect(link).toHaveClass('botao');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('CA-BOTAO.06 · com ícone, o nome é só o texto', () => {
    render(<Botao icone="mais">Novo lead</Botao>);
    expect(screen.getByRole('button')).toHaveAccessibleName('Novo lead');
  });

  it('CA-BOTAO.07 · funciona só com o teclado', async () => {
    const clique = vi.fn();
    render(<Botao onClick={clique}>Salvar</Botao>);
    await userEvent.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(clique).toHaveBeenCalledTimes(2);
  });

  it('CA-BOTAO.08 · sem problemas de acessibilidade', async () => {
    const { container } = render(
      <div>
        <Botao variante="principal">Entrar</Botao>
        <Botao icone="mais">Novo lead</Botao>
        <Botao carregando textoCarregando="Salvando…">Salvar</Botao>
        <Botao href="/inicio">Voltar ao início</Botao>
        <Botao disabled>Desabilitado</Botao>
      </div>,
    );
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
