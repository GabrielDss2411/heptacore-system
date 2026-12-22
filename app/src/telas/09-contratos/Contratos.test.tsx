import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 9 (2-especificacao/flows/09-contratos.md). O CA-9.05 (a largura de 1280) é conferido na tela.

const linhas = () => screen.getAllByRole('row').slice(1);

describe('Fluxo 9 · Contratos', () => {
  it('CA-9.01 · o contrato sem assinatura vem em cima, e o da parcela vencida logo depois', () => {
    abrir('/contratos');
    expect(linhas()[0]).toHaveTextContent('Ferraz & Lemos Advocacia');
    expect(linhas()[1]).toHaveTextContent('Clínica Renova');
    expect(linhas()[1]).toHaveTextContent('Vencida há 9 dias');
  });

  it('CA-9.02 · "Marcar como assinado" deixa o contrato vigente, com a entrada vencendo hoje e o histórico anotado', async () => {
    abrir('/contratos?ficha=ferraz-lemos');
    const ficha = screen.getByRole('dialog', { name: 'Ferraz & Lemos Advocacia' });
    await userEvent.click(within(ficha).getByRole('button', { name: 'Marcar como assinado' }));
    expect(within(ficha).getByText('Vigente')).toBeInTheDocument();
    expect(within(ficha).getByText('Vence 05/12')).toBeInTheDocument();
    expect(within(ficha).getByText(/Contrato assinado\. A entrada vence hoje/)).toBeInTheDocument();
  });

  it('CA-9.03 · pagar a terceira parcela da Renova quita o contrato, com 100% recebido', async () => {
    abrir('/contratos?ficha=renova');
    const ficha = screen.getByRole('dialog', { name: 'Clínica Renova' });
    const pagar = within(ficha).getAllByRole('button', { name: 'Registrar o pagamento' });
    for (const botao of pagar.reverse()) await userEvent.click(botao);
    expect(within(ficha).getByText('Quitado')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('link', { name: 'Clínica Renova' }).closest('tr')).toHaveTextContent('100%');
  });

  it('CA-9.04 · a proposta aceita da Ferraz & Lemos mostra o contrato enviado, com o link', async () => {
    const roteador = abrir('/propostas');
    const linha = screen.getByRole('link', { name: 'Ferraz & Lemos Advocacia' }).closest('tr')!;
    expect(linha).toHaveTextContent('Contrato enviado · aguardando a assinatura');
    await userEvent.click(within(linha).getByRole('link', { name: 'Ver o contrato' }));
    await act(async () => {});
    expect(roteador.state.location.pathname).toBe('/contratos');
    expect(screen.getByRole('dialog', { name: 'Ferraz & Lemos Advocacia' })).toBeInTheDocument();
  });
});
