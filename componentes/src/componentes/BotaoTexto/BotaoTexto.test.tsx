// Os critérios de aceite do BotaoTexto.md, um teste por critério, com o mesmo número.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { BotaoTexto } from './BotaoTexto';

describe('BotaoTexto', () => {
  it('CA-BOTAOTEXTO.01 · num formulário, sem type, não envia', async () => {
    const enviar = vi.fn();
    render(
      <form onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <BotaoTexto>Voltar</BotaoTexto>
      </form>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(enviar).not.toHaveBeenCalled();
  });

  it('CA-BOTAOTEXTO.02 · com ícone, o nome é só o texto', () => {
    render(<BotaoTexto icone="relogio">Enviar de novo</BotaoTexto>);
    expect(screen.getByRole('button')).toHaveAccessibleName('Enviar de novo');
  });

  it('CA-BOTAOTEXTO.03 · desabilitado, não responde', async () => {
    const clique = vi.fn();
    render(<BotaoTexto disabled onClick={clique}>Enviar de novo</BotaoTexto>);
    await userEvent.click(screen.getByRole('button'));
    expect(clique).not.toHaveBeenCalled();
  });

  it('CA-BOTAOTEXTO.04 · sem problemas de acessibilidade', async () => {
    const { container } = render(
      <div>
        <BotaoTexto>Limpar filtros</BotaoTexto>
        <BotaoTexto icone="relogio" disabled>Enviar de novo</BotaoTexto>
      </div>,
    );
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
