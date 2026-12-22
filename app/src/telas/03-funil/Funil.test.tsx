import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 3 (2-especificacao/flows/03-funil.md). O CA-3.01 e o CA-3.09 (o que cabe na tela e a
// largura de 390) são conferidos na tela.

const coluna = (nome: string) => screen.getByRole('region', { name: nome });
const arrastar = async (empresa: string, para: HTMLElement) => {
  const cartao = screen.getByRole('button', { name: empresa }).closest('article')!;
  const dataTransfer = { setData() {}, effectAllowed: '', dropEffect: '' };
  fireEvent.dragStart(cartao, { dataTransfer });
  await act(() => new Promise((r) => requestAnimationFrame(() => r(null))));
  fireEvent.dragOver(para, { dataTransfer });
  fireEvent.drop(para, { dataTransfer });
};

describe('Fluxo 3 · Funil', () => {
  it('CA-3.02 · soltar o card em outra coluna leva ele para o topo, muda as quantidades e avisa', async () => {
    abrir('/funil');
    await arrastar('Clínica Vitta Odonto', coluna('Qualificado'));
    const qualificado = coluna('Qualificado');
    expect(within(qualificado).getAllByRole('button')[0]).toHaveTextContent('Clínica Vitta Odonto');
    expect(within(qualificado).getByText('2')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Clínica Vitta Odonto foi para Qualificado.');
  });

  it('CA-3.03 e CA-3.04 · soltar em "Diagnóstico marcado" abre a janela, e sem os campos nada muda', async () => {
    abrir('/funil');
    await arrastar('Contábil Prisma', coluna('Diagnóstico marcado'));
    const janela = screen.getByRole('dialog', { name: 'Marcar o diagnóstico' });
    await userEvent.click(within(janela).getByRole('button', { name: 'Marcar o diagnóstico' }));
    expect(within(janela).getByLabelText('Dia')).toHaveAccessibleDescription('Escolha o dia do diagnóstico.');
    expect(within(janela).getByLabelText('Nota de passagem')).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() => expect(within(janela).getByLabelText('Dia')).toHaveFocus());
    expect(within(coluna('Qualificado')).getByRole('button', { name: 'Contábil Prisma' })).toBeInTheDocument();
  });

  it('CA-3.05 e CA-3.06 · a perda pede o motivo; com ele, o lead sai do quadro e vai para os perdidos', async () => {
    abrir('/funil?mover=perdido&lead=ferraz-lemos');
    const janela = screen.getByRole('dialog', { name: 'Por que perdemos este lead?' });
    await userEvent.click(within(janela).getByRole('button', { name: 'Marcar como perdido' }));
    expect(within(janela).getByRole('alert')).toHaveTextContent('Escolha o motivo');
    await userEvent.click(within(janela).getByRole('radio', { name: /Preço/ }));
    await userEvent.click(within(janela).getByRole('button', { name: 'Marcar como perdido' }));
    expect(screen.queryByRole('button', { name: 'Ferraz & Lemos Advocacia' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: /Perdidos/ }));
    expect(screen.getByRole('tab', { name: /Perdidos/ })).toHaveTextContent('5');
    const linha = screen.getByRole('link', { name: 'Ferraz & Lemos Advocacia' }).closest('tr')!;
    expect(linha).toHaveTextContent('Preço');
    expect(linha).toHaveTextContent('05/03/2027');
  });

  it('CA-3.07, CA-3.08 e CA-3.10 · Enter no card abre a gaveta; avançar muda a etapa e o histórico; Esc fecha e devolve o foco', async () => {
    abrir('/funil');
    const cartao = screen.getByRole('button', { name: 'Contábil Prisma' });
    cartao.focus();
    await userEvent.keyboard('{Enter}');
    const gaveta = screen.getByRole('dialog', { name: 'Contábil Prisma' });
    expect(within(gaveta).getByRole('heading', { name: 'Contábil Prisma' })).toHaveFocus();
    await userEvent.click(within(gaveta).getByRole('button', { name: /Avançar para Diagnóstico marcado/ }));
    // avançar para "Diagnóstico marcado" pede a janela da passagem
    expect(screen.getByRole('dialog', { name: 'Marcar o diagnóstico' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await userEvent.click(within(gaveta).getByRole('combobox', { name: 'Etapa' }));
    await userEvent.click(within(gaveta).getByRole('option', { name: 'Lead frio' }));
    expect(within(gaveta).getAllByRole('listitem')[0]).toHaveTextContent('Foi para Lead frio · Victor');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Contábil Prisma' })).toHaveFocus());
  });
});
