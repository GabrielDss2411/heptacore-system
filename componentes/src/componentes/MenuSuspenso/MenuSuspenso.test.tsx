import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { MenuSuspenso, type ItemDoMenu } from './MenuSuspenso';

// Os critérios de aceite do MenuSuspenso (MenuSuspenso.md).

const montar = (copiar = vi.fn(), mudar = vi.fn(), perder = vi.fn()) => {
  const itens: ItemDoMenu[] = [
    { texto: 'Copiar o WhatsApp', icone: 'copiar', aoEscolher: copiar },
    { texto: 'Mudar o dono', icone: 'pessoas', aoEscolher: mudar, desativado: true },
    'separador',
    { texto: 'Marcar como perdido', icone: 'lixeira', perigo: true, aoEscolher: perder },
  ];
  render(<MenuSuspenso rotulo="Mais ações do lead" itens={itens} />);
  return { copiar, mudar, perder };
};
const botao = () => screen.getByRole('button', { name: 'Mais ações do lead' });

describe('MenuSuspenso', () => {
  it('CA-MENUSUSPENSO.01 · o botão tem o nome do rótulo e diz que abre um menu', () => {
    montar();
    expect(botao()).toHaveAttribute('aria-haspopup', 'menu');
    expect(botao()).toHaveAttribute('aria-expanded', 'false');
  });

  it('CA-MENUSUSPENSO.02 · clicar e escolher roda a ação uma vez e fecha o menu', async () => {
    const { copiar } = montar();
    await userEvent.click(botao());
    await userEvent.click(screen.getByRole('menuitem', { name: 'Copiar o WhatsApp' }));
    expect(copiar).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('CA-MENUSUSPENSO.03 · só pelo teclado, o Enter abre, a seta anda e o Enter escolhe', async () => {
    const { perder } = montar();
    botao().focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('menu', { name: 'Mais ações do lead' })).toBeInTheDocument();
    // a ação desativada é pulada pela seta
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(perder).toHaveBeenCalledTimes(1);
  });

  it('CA-MENUSUSPENSO.04 · o Esc fecha sem rodar nada, e o foco volta ao botão', async () => {
    const { copiar, perder } = montar();
    await userEvent.click(botao());
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(copiar).not.toHaveBeenCalled();
    expect(perder).not.toHaveBeenCalled();
    expect(botao()).toHaveFocus();
  });

  it('CA-MENUSUSPENSO.05 · a ação desativada não roda', async () => {
    const { mudar } = montar();
    await userEvent.click(botao());
    const item = screen.getByRole('menuitem', { name: 'Mudar o dono' });
    expect(item).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(item);
    expect(mudar).not.toHaveBeenCalled();
  });

  it('CA-MENUSUSPENSO.06 · o separador e a ação de perigo aparecem, na ordem dos itens', async () => {
    montar();
    await userEvent.click(botao());
    const itens = screen.getAllByRole('menuitem').map((i) => i.textContent);
    expect(itens).toEqual(['Copiar o WhatsApp', 'Mudar o dono', 'Marcar como perdido']);
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('CA-MENUSUSPENSO.07 · fechado e aberto, sem problemas de acessibilidade', async () => {
    montar();
    expect(await semProblemasDeAcessibilidade(document.body)).toEqual([]);
    await userEvent.click(botao());
    expect(await semProblemasDeAcessibilidade(document.body)).toEqual([]);
  });
});
