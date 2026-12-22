import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 6 (2-especificacao/flows/06-propostas.md). O CA-6.06 (a largura de 1280) é conferido na tela.

const linha = (empresa: string) => screen.getByRole('link', { name: empresa }).closest('tr')!;

describe('Fluxo 6 · Propostas', () => {
  it('CA-6.01 e CA-6.02 · as em aberto mostram o próximo passo do dia certo do follow-up', () => {
    abrir('/propostas');
    expect(linha('Mercado Bom Preço')).toHaveTextContent('Hoje · dia 4');
    expect(linha('Mercado Bom Preço')).toHaveTextContent('E15 · o follow-up, por e-mail');
    expect(linha('Ferraz & Lemos Advocacia')).toHaveTextContent('Contrato enviado · aguardando a assinatura');
  });

  it('CA-6.03 e CA-6.04 · registrar pede o valor; com ele, a proposta vai para as em aberto, no dia 0', async () => {
    abrir('/propostas?aba=afazer');
    await userEvent.click(within(linha('Laboratório Vida')).getByRole('button', { name: 'Registrar a proposta' }));
    const janela = screen.getByRole('dialog', { name: 'Registrar a proposta' });
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar a proposta' }));
    expect(within(janela).getByLabelText('Valor (R$)')).toHaveAccessibleDescription('Escreva o valor da opção escolhida.');
    await userEvent.type(within(janela).getByLabelText('Valor (R$)'), '15.300');
    await userEvent.click(within(janela).getByRole('radio', { name: /Completo/ }));
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar a proposta' }));
    await userEvent.click(screen.getByRole('tab', { name: /Em aberto/ }));
    expect(linha('Laboratório Vida')).toHaveTextContent('R$ 15.300');
    expect(linha('Laboratório Vida')).toHaveTextContent('Hoje · dia 0');
    expect(screen.getByRole('region', { name: 'Os números das propostas' })).toHaveTextContent('R$ 43,5 mil');
  });

  it('CA-6.05 · "Ver o cliente" abre a página do cliente', async () => {
    const roteador = abrir('/propostas?aba=aceitas');
    await userEvent.click(within(linha('Engenharia Alvo')).getByRole('link', { name: 'Ver o cliente' }));
    expect(roteador.state.location.pathname).toBe('/clientes/alvo');
  });
});
