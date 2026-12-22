import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 13 (2-especificacao/flows/13-projeto-do-cliente.md): a aba Projetos do cliente e a
// página do projeto, com o Suporte e os Treinamentos.

describe('Fluxo 13 · O projeto do cliente', { timeout: 20000 }, () => {
  it('CA-13.01 · a página do cliente tem a aba Projetos, depois da Visão geral, com a quantidade', () => {
    abrir('/clientes/pilar');
    const abas = screen.getAllByRole('tab');
    expect(abas[0]).toHaveTextContent('Visão geral');
    expect(abas[1]).toHaveTextContent(/^Projetos\s*2$/);
  });

  it('CA-13.02 · a aba Projetos mostra só os projetos daquele cliente', async () => {
    abrir('/clientes/pilar?aba=projetos&projetos=todos');
    const linhas = screen.getAllByRole('row').slice(1);
    expect(linhas).toHaveLength(2);
    const aba = screen.getByRole('tabpanel');
    expect(within(aba).getByRole('link', { name: 'Site com o portfólio de obras' })).toBeInTheDocument();
    expect(within(aba).queryByRole('link', { name: 'Orçamento das obras' })).not.toBeInTheDocument();
  });

  it('CA-13.03 · o clique no projeto abre a página dele, sem gaveta', async () => {
    const roteador = abrir('/clientes/alvo?aba=projetos');
    await userEvent.click(within(screen.getByRole('tabpanel')).getByRole('link', { name: 'Orçamento das obras' }));
    expect(roteador.state.location.pathname).toBe('/clientes/alvo/projetos/alvo-orcamento');
    expect(screen.getByRole('heading', { level: 1, name: 'Orçamento das obras' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('CA-13.04 · a página mostra a migalha com o cliente, o título e as seis etapas com a atual marcada', () => {
    abrir('/clientes/pilar/projetos/pilar-site');
    const migalhas = screen.getByRole('navigation', { name: 'Você está em' });
    expect(within(migalhas).getByRole('link', { name: 'Construtora Pilar' })).toBeInTheDocument();
    const etapas = screen.getByRole('heading', { name: 'As seis etapas do Método Hepta' }).parentElement!;
    expect(within(etapas).getAllByRole('listitem')).toHaveLength(6);
    expect(within(etapas).getByText('Treinamento').closest('li')).toHaveAttribute('aria-current', 'step');
  });

  it('CA-13.05 · "Avançar para Integração" muda a etapa e o histórico ganha a linha', async () => {
    abrir('/clientes/sorriso-pleno/projetos/sorriso-agenda');
    await userEvent.click(screen.getByRole('button', { name: /Avançar para Integração/ }));
    const etapas = screen.getByRole('heading', { name: 'As seis etapas do Método Hepta' }).parentElement!;
    expect(within(etapas).getByText('Integração').closest('li')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText(/Foi para Integração/)).toBeInTheDocument();
  });

  it('CA-13.06 · a aba Suporte lista só os tickets daquele projeto', () => {
    abrir('/clientes/pilar/projetos/pilar-site?aba=suporte');
    const linhas = screen.getAllByRole('row').slice(1);
    expect(linhas).toHaveLength(1);
    expect(linhas[0]).toHaveTextContent('TK-0003');
  });

  it('CA-13.07 · o material adicionado aparece no topo da lista', async () => {
    abrir('/clientes/pilar/projetos/pilar-orcamento?aba=treinamentos&novo=1');
    const janela = screen.getByRole('dialog', { name: 'Adicionar material' });
    await userEvent.type(within(janela).getByLabelText('Título'), 'Como fechar a medição do mês');
    await userEvent.click(within(janela).getByRole('combobox', { name: 'Tipo' }));
    await userEvent.click(screen.getByRole('option', { name: /Vídeo/ }));
    await userEvent.type(within(janela).getByLabelText('Link'), 'https://www.youtube.com/watch?v=exemplo');
    await userEvent.click(within(janela).getByRole('button', { name: 'Adicionar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getAllByRole('listitem').find((li) => li.classList.contains('materiais__item'))).toHaveTextContent('Como fechar a medição do mês');
  });

  it('CA-13.07 · o material sem título e sem link mostra os erros', async () => {
    abrir('/clientes/pilar/projetos/pilar-orcamento?aba=treinamentos&novo=1');
    const janela = screen.getByRole('dialog', { name: 'Adicionar material' });
    await userEvent.click(within(janela).getByRole('button', { name: 'Adicionar' }));
    expect(within(janela).getByLabelText('Título')).toHaveAccessibleDescription(/título/);
    expect(within(janela).getByLabelText('Link')).toHaveAccessibleDescription(/https/);
  });

  it('CA-13.08 · o projeto com o cliente errado volta para a página do cliente, com o aviso', async () => {
    const roteador = abrir('/clientes/alvo/projetos/pilar-site');
    expect(roteador.state.location.pathname).toBe('/clientes/alvo');
    expect(await screen.findByText('Este projeto não é deste cliente.')).toBeInTheDocument();
  });
});
