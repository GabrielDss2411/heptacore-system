import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 14 (2-especificacao/flows/14-portal-do-cliente.md): o portal do cliente, com os
// projetos, o financeiro e os treinamentos. O suporte do portal fica nos testes do fluxo 15.

const menu = () => screen.getByRole('navigation', { name: 'Menu do sistema' });

describe('Fluxo 14 · O portal do cliente', () => {
  it('CA-14.01 · o menu do portal tem só Projetos, Financeiro, Treinamentos e Suporte', () => {
    abrir('/portal');
    expect(within(menu()).getAllByRole('link').map((a) => a.textContent)).toEqual(['Projetos', 'Financeiro', 'Treinamentos', 'Suporte']);
  });

  it('CA-14.02 · o portal da Engenharia Alvo mostra só o que é dela', () => {
    abrir('/portal?cliente=alvo');
    expect(screen.getByRole('heading', { level: 2, name: 'Orçamento das obras' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Site com o portfólio de obras' })).not.toBeInTheDocument();
    expect(screen.getByText(/1 ticket em aberto/)).toBeInTheDocument();
  });

  it('CA-14.03 · o projeto na etapa 4 mostra as seis peças com a quarta marcada e a data com as palavras do cliente', () => {
    abrir('/portal?cliente=renova');
    const bloco = screen.getByRole('region', { name: 'Painel das faltas' });
    expect(within(bloco).getByRole('img', { name: 'Etapa 4 de 6: Integração' })).toBeInTheDocument();
    expect(within(bloco).getByText('Nova data a combinar')).toBeInTheDocument();
  });

  it('CA-14.04 · o projeto esperando o cliente mostra "Esperando você" com o que falta', () => {
    abrir('/portal?cliente=vale-norte');
    const bloco = screen.getByRole('region', { name: 'Rastreio das entregas' });
    expect(within(bloco).getAllByText('Esperando você').length).toBeGreaterThan(0);
    expect(within(bloco).getByText(/Para o projeto seguir, falta/)).toBeInTheDocument();
  });

  it('CA-14.05 · os boletos aparecem com a situação, e os pagos ficam no fim', () => {
    abrir('/portal/financeiro?cliente=renova');
    const linhas = screen.getAllByRole('row').slice(1);
    expect(linhas).toHaveLength(3);
    expect(linhas[0]).toHaveTextContent(/Vencido há 9 dias/);
    expect(linhas[1]).toHaveTextContent(/Pago em/);
    expect(linhas[2]).toHaveTextContent(/Pago em/);
  });

  it('CA-14.06 · "Copiar o código" mostra o aviso "Código copiado"', async () => {
    abrir('/portal/financeiro?cliente=renova');
    await userEvent.click(screen.getByRole('button', { name: /Copiar o código do boleto/ }));
    expect(await screen.findByText(/Código copiado/)).toBeInTheDocument();
  });

  it('CA-14.07 · a aba Contratos mostra o número, o valor e a situação', () => {
    abrir('/portal/financeiro?cliente=renova&aba=contratos');
    const linhas = screen.getAllByRole('row').slice(1);
    expect(linhas).toHaveLength(1);
    expect(linhas[0]).toHaveTextContent('Contrato 2026-003');
    expect(linhas[0]).toHaveTextContent('R$ 12.900');
  });

  it('CA-14.08 · os materiais aparecem agrupados pelo projeto, com o tipo', () => {
    abrir('/portal/treinamentos?cliente=pilar');
    const grupo = screen.getByRole('region', { name: 'Orçamento em 1 dia' });
    expect(within(grupo).getAllByText(/^Vídeo ·|^Manual ·|^Documento ·/).length).toBe(3);
    expect(screen.getByRole('region', { name: 'Site com o portfólio de obras' })).toBeInTheDocument();
  });

  it('sem materiais, o portal mostra o vazio', () => {
    abrir('/portal/treinamentos?cliente=alvo');
    expect(screen.getByText('Nenhum material ainda')).toBeInTheDocument();
  });

  it('o administrador vê a faixa "como o cliente vê" e volta para o cliente', async () => {
    const roteador = abrir('/portal?cliente=alvo');
    const faixa = screen.getByRole('note');
    expect(faixa).toHaveTextContent('Você está vendo o portal como a Engenharia Alvo vê.');
    await userEvent.click(within(faixa).getByRole('link', { name: 'Voltar para o cliente' }));
    expect(roteador.state.location.pathname).toBe('/clientes/alvo');
  });
});
