import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 8 (2-especificacao/flows/08-projetos.md). Desde 17/12/2026, as regras valem nos dois
// lugares da lista: em Operações › Projetos, para os internos, e na aba Projetos do cliente, com a página do projeto no
// lugar da gaveta (fluxos 12 e 13). O CA-8.06 (a largura de 1280) é conferido na tela.

const linhas = () => screen.getAllByRole('row').slice(1);

describe('Fluxo 8 · Projetos', () => {
  it('CA-8.01 · o atrasado aparece em cima, com "Atrasado há 3 dias"', () => {
    abrir('/clientes/renova?aba=projetos');
    expect(linhas()[0]).toHaveTextContent('Painel das faltas');
    expect(linhas()[0]).toHaveTextContent('Atrasado há 3 dias');
  });

  it('CA-8.02 · "Pôr no ar" leva o projeto para "No ar", com a data de hoje', async () => {
    abrir('/clientes/pilar/projetos/pilar-site');
    await userEvent.click(screen.getByRole('button', { name: 'Pôr no ar' }));
    expect(screen.getAllByText('No ar desde 05/12').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Pôr no ar' })).not.toBeInTheDocument();
  });

  it('CA-8.03 · o filtro "Site" mostra só o site, e o total diz "1 de 3 projetos"', async () => {
    abrir('/operacoes/projetos');
    await userEvent.click(screen.getByRole('combobox', { name: 'Tipo' }));
    await userEvent.click(screen.getByRole('option', { name: 'Site' }));
    expect(linhas()).toHaveLength(1);
    expect(screen.getByText('1 de 3 projetos')).toBeInTheDocument();
  });

  it('CA-8.04 · "O cliente respondeu" tira o projeto da espera', async () => {
    abrir('/clientes/vale-norte/projetos/vale-rastreio');
    await userEvent.click(screen.getByRole('button', { name: 'O cliente respondeu' }));
    expect(screen.getByText(/^Em dia · faltam/)).toBeInTheDocument();
  });

  it('CA-8.05 · a etapa nas seis peças é lida como "Etapa 3 de 6: Construção"', () => {
    abrir('/operacoes/projetos');
    expect(screen.getAllByRole('img', { name: 'Etapa 3 de 6: Construção' }).length).toBeGreaterThan(0);
  });

  it('a ficha do projeto interno abre pelo endereço e avança a etapa', async () => {
    abrir('/operacoes/projetos?ficha=interno-portal');
    const ficha = screen.getByRole('dialog', { name: 'O portal do cliente no sistema' });
    await userEvent.click(within(ficha).getByRole('button', { name: /Avançar para Construção/ }));
    expect(within(ficha).getAllByText(/Foi para Construção/).length).toBeGreaterThan(0);
  });
});
