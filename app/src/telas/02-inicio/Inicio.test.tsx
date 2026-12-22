import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 2 (2-especificacao/flows/02-inicio.md). O CA-2.01 e o CA-2.09 (o que cabe sem rolar e a
// largura de 390) e o CA-2.08 (a gaveta do menu no tablet) são conferidos na tela.

describe('Fluxo 2 · Início', () => {
  it('CA-2.02 e CA-2.03 · cada número compara com o período anterior em palavras, e o tempo de resposta diz a meta', () => {
    abrir('/');
    const numeros = screen.getByRole('region', { name: 'Os números do período' });
    expect(within(numeros).getByText('+33%')).toBeInTheDocument();
    expect(within(numeros).getByText('3 min mais rápido')).toBeInTheDocument();
    expect(within(numeros).getByText(/meta: 5 min/)).toBeInTheDocument();
  });

  it('CA-2.04 · o lead sem resposta vem primeiro, com o tempo de espera em texto', () => {
    abrir('/');
    const linhas = within(screen.getByRole('region', { name: 'Leads que entraram' })).getAllByRole('row');
    expect(linhas[1]).toHaveTextContent('Transportes Rota Sul');
    expect(linhas[1]).toHaveTextContent('Sem resposta');
    expect(linhas[1]).toHaveTextContent('Esperando há 12 min');
  });

  it('CA-2.05 · as setas andam entre as abas e filtram a lista', async () => {
    abrir('/');
    const todos = screen.getByRole('tab', { name: /Todos/ });
    todos.focus();
    await userEvent.keyboard('{ArrowRight}');
    const semResposta = screen.getByRole('tab', { name: /Sem resposta/ });
    expect(semResposta).toHaveFocus();
    expect(semResposta).toHaveAttribute('aria-selected', 'true');
    expect(within(screen.getByRole('region', { name: 'Leads que entraram' })).getAllByRole('row')).toHaveLength(2);
  });

  it('CA-2.06 · sem leads, a lista mostra o estado vazio', () => {
    abrir('/?estado=vazio');
    expect(screen.getByText('Nenhum lead ainda')).toBeInTheDocument();
    expect(screen.getByText('O funil começa no primeiro lead')).toBeInTheDocument();
  });

  it('CA-2.07 · a área sem página mostra o aviso, lido pelo leitor de tela', async () => {
    abrir('/');
    await userEvent.click(screen.getByRole('link', { name: 'Configurações' }));
    expect(screen.getByRole('status')).toHaveTextContent('Configurações: esta área chega com os próximos fluxos.');
  });

  it('CA-2.11 · o menu recolhe, o botão diz "Abrir o menu", e cada item continua com o nome', async () => {
    abrir('/');
    await userEvent.click(screen.getByRole('button', { name: 'Recolher o menu' }));
    const abrirMenu = screen.getByRole('button', { name: 'Abrir o menu', expanded: false });
    expect(abrirMenu).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Funil' })).toHaveAttribute('title', 'Funil');
    expect(localStorage.getItem('heptacore-sistema-menu-recolhido')).toBe('1');
    await userEvent.click(abrirMenu);
  });

  it('CA-2.10 · a tabela tem o cabeçalho de cada coluna', () => {
    abrir('/');
    const leads = screen.getByRole('region', { name: 'Leads que entraram' });
    expect(within(leads).getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['Lead', 'Setor', 'Equipe', 'Origem', 'Etapa', 'Dono', 'Entrou', 'Resposta']);
  });
});
