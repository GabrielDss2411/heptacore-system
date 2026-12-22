import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 4 (2-especificacao/flows/04-leads.md). O CA-4.01 e o CA-4.09 (as larguras) são
// conferidos na tela.

const linhas = () => screen.getAllByRole('row').slice(1);
const total = () => screen.getByText(/\d+ (de \d+ )?leads?$/);

describe('Fluxo 4 · Leads', () => {
  it('CA-4.02 · a busca sem acento acha o lead, e o total diz "x de y leads"', async () => {
    abrir('/leads');
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar leads' }), 'goiania');
    expect(linhas()).toHaveLength(1);
    expect(linhas()[0]).toHaveTextContent('Construtora Base Forte');
    expect(total()).toHaveTextContent('1 de 24 leads');
  });

  it('CA-4.03 · com um filtro, trocar de aba mantém o filtro, e cada aba conta com ele', async () => {
    abrir('/leads');
    await userEvent.click(screen.getByRole('combobox', { name: 'Origem' }));
    await userEvent.click(screen.getByRole('option', { name: 'Google' }));
    const google = linhas().length;
    expect(screen.getByRole('tab', { name: /Todos/ })).toHaveTextContent(String(google));
    await userEvent.click(screen.getByRole('tab', { name: /Perdidos/ }));
    expect(linhas().every((l) => l.textContent!.includes('Google'))).toBe(true);
  });

  it('CA-4.04 · sem resultado, o vazio aparece, e "Limpar filtros" volta a lista inteira', async () => {
    abrir('/leads?busca=padaria%20central');
    expect(screen.getByText('Nenhum lead com esses filtros')).toBeInTheDocument();
    await userEvent.click(within(screen.getByText('Nenhum lead com esses filtros').parentElement!).getByRole('button', { name: 'Limpar filtros' }));
    expect(linhas()).toHaveLength(24);
  });

  it('CA-4.05 · dois cliques em "Lead" ordenam de A a Z e de Z a A, com o aria-sort', async () => {
    abrir('/leads');
    const cabecalho = () => screen.getByRole('columnheader', { name: /Lead/ });
    await userEvent.click(screen.getByRole('button', { name: /^Lead/ }));
    expect(cabecalho()).toHaveAttribute('aria-sort', 'ascending');
    expect(linhas()[0]).toHaveTextContent('Auto Center Pistão');
    await userEvent.click(screen.getByRole('button', { name: /^Lead/ }));
    expect(cabecalho()).toHaveAttribute('aria-sort', 'descending');
    expect(linhas()[0]).toHaveTextContent('Transportes Rota Sul');
  });

  it('CA-4.06 e CA-4.07 · o clique na linha abre a gaveta, e o lead perdido mostra "Perdido · motivo"', async () => {
    abrir('/leads');
    await userEvent.click(screen.getByText('Pet Shop Amigo Fiel').closest('tr')!.querySelector('td:nth-child(3)')!);
    const gaveta = screen.getByRole('dialog', { name: 'Pet Shop Amigo Fiel' });
    await userEvent.click(within(gaveta).getByRole('button', { name: 'Marcar como perdido' }));
    const janela = screen.getByRole('dialog', { name: 'Por que perdemos este lead?' });
    await userEvent.click(within(janela).getByRole('radio', { name: /Concorrente/ }));
    await userEvent.click(within(janela).getByRole('button', { name: 'Marcar como perdido' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.getByText('Pet Shop Amigo Fiel').closest('tr')).toHaveTextContent('Perdido · Concorrente');
    expect(screen.getByRole('tab', { name: /Perdidos/ })).toHaveTextContent('5');
  });

  it('CA-4.08 · o "/" leva o foco para a busca', async () => {
    abrir('/leads');
    await userEvent.keyboard('/');
    expect(screen.getByRole('searchbox', { name: 'Buscar leads' })).toHaveFocus();
  });
});
