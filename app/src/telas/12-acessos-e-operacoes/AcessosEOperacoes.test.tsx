import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 12 (2-especificacao/flows/12-acessos-e-operacoes.md): os dois níveis de acesso, o menu
// da equipe com o grupo Operações e os projetos internos.

async function entrarCom(email: string) {
  const roteador = abrir('/entrar', null);
  await userEvent.type(screen.getByLabelText('E-mail'), email);
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123');
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
  await waitFor(() => expect(roteador.state.location.pathname).not.toBe('/entrar'), { timeout: 4000 });
  return roteador;
}
const menu = () => screen.getByRole('navigation', { name: 'Menu do sistema' });

describe('Fluxo 12 · Acessos e Operações', { timeout: 20000 }, () => {
  it('CA-12.01 · o administrador entra e vai para o Início', async () => {
    const roteador = await entrarCom('victor@heptacore.com.br');
    expect(roteador.state.location.pathname).toBe('/');
  });

  it('CA-12.02 · o cliente entra e vai para o portal, com o nome da empresa dele', async () => {
    const roteador = await entrarCom('ricardo@engenhariaalvo.com.br');
    expect(roteador.state.location.pathname).toBe('/portal');
    expect(await screen.findByRole('heading', { level: 1, name: 'Olá, Ricardo' })).toBeInTheDocument();
    expect(screen.getAllByText(/Engenharia Alvo/).length).toBeGreaterThan(0);
  });

  it('CA-12.03 · o cliente que abre /leads vê o portal', async () => {
    const roteador = await entrarCom('ricardo@engenhariaalvo.com.br');
    await screen.findByRole('heading', { level: 1, name: 'Olá, Ricardo' });
    await act(() => roteador.navigate('/leads'));
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/portal'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Olá, Ricardo' })).toBeInTheDocument();
  });

  it('CA-12.04 · o menu tem Comercial, Clientes e Operações, e Operações tem Projetos, Suporte e Configurações', () => {
    abrir('/');
    expect(within(menu()).getAllByText(/^(Comercial|Clientes|Operações)$/, { selector: 'p' }).map((p) => p.textContent)).toEqual(['Comercial', 'Clientes', 'Operações']);
    const operacoes = within(menu()).getByRole('list', { name: 'Operações' });
    expect(within(operacoes).getAllByRole('link').map((a) => a.textContent?.replace(/\d+$/, ''))).toEqual(['Projetos', 'Suporte', 'Configurações']);
  });

  it('CA-12.05 · o grupo Clientes não tem mais Projetos', () => {
    abrir('/');
    const clientes = within(menu()).getByRole('list', { name: 'Clientes' });
    expect(within(clientes).queryByRole('link', { name: /Projetos/ })).not.toBeInTheDocument();
  });

  it('CA-12.06 · Operações › Projetos mostra só os internos, sem a empresa do cliente', () => {
    abrir('/operacoes/projetos?aba=todos');
    const linhas = screen.getAllByRole('row').slice(1);
    expect(linhas).toHaveLength(4);
    expect(screen.queryByText('Orçamento das obras')).not.toBeInTheDocument();
    expect(screen.queryByText(/Engenharia Alvo/)).not.toBeInTheDocument();
  });

  it('o endereço antigo /projetos vai para Operações › Projetos', () => {
    const roteador = abrir('/projetos');
    expect(roteador.state.location.pathname).toBe('/operacoes/projetos');
  });
});
