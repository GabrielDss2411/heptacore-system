// Os critérios de aceite do BotaoIcone.md, um teste por critério, com o mesmo número.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { BotaoIcone } from './BotaoIcone';

describe('BotaoIcone', () => {
  it('CA-BOTAOICONE.01 · o nome é o rótulo', () => {
    render(<BotaoIcone icone="fechar" rotulo="Fechar" />);
    expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
  });

  it('CA-BOTAOICONE.02 · a dica do mouse mostra o rótulo', () => {
    render(<BotaoIcone icone="fechar" rotulo="Fechar" />);
    expect(screen.getByRole('button')).toHaveAttribute('title', 'Fechar');
  });

  it('CA-BOTAOICONE.03 · num formulário, não envia', async () => {
    const enviar = vi.fn();
    render(
      <form onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <BotaoIcone icone="fechar" rotulo="Fechar" />
      </form>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(enviar).not.toHaveBeenCalled();
  });

  it('CA-BOTAOICONE.04 · sem problemas de acessibilidade', async () => {
    const { container } = render(
      <div>
        <BotaoIcone icone="fechar" rotulo="Fechar" />
        <BotaoIcone icone="mais" rotulo="Novo lead" disabled />
      </div>,
    );
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
