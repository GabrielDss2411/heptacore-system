import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';
import { CONTRATOS } from '../../dados/clientes';
import { LANCAMENTOS } from '../../dados/financeiro';
import { brl, lancamentosDosContratos, somasDoMes } from '../../financeiro/regras';

// Os critérios de aceite do fluxo 11 (2-especificacao/flows/11-financeiro.md). O CA-11.13 (as larguras) é conferido na tela.

const TODOS = [...lancamentosDosContratos(CONTRATOS), ...LANCAMENTOS];
const DEZEMBRO = somasDoMes(TODOS, '2026-12');
const NOVEMBRO = somasDoMes(TODOS, '2026-11');
const numero = (rotulo: string) => screen.getByText(rotulo, { selector: '.numeros__rotulo' }).parentElement!;
const gaveta = (nome = 'Novo lançamento') => screen.getByRole('dialog', { name: nome });
const linhas = () => screen.getAllByRole('row').slice(1);
async function escolher(rotulo: string, opcao: string) {
  await userEvent.click(within(gaveta()).getByLabelText(rotulo));
  await userEvent.click(within(gaveta()).getByRole('option', { name: opcao }));
}

describe('Fluxo 11 · Financeiro', () => {
  it('CA-11.01 · os três números mostram dezembro, só com os pagos, e a diferença para novembro', () => {
    abrir('/financeiro');
    expect(numero('Entradas')).toHaveTextContent(brl(DEZEMBRO.entradas));
    expect(numero('Saídas')).toHaveTextContent(brl(DEZEMBRO.saidas));
    expect(numero('Resultado')).toHaveTextContent(brl(DEZEMBRO.resultado));
    expect(numero('Entradas')).toHaveTextContent(brl(Math.abs(DEZEMBRO.entradas - NOVEMBRO.entradas)));
    expect(numero('Entradas')).toHaveTextContent('que em novembro');
  });

  it('CA-11.02 · o foco em outubro mostra o resumo do mês, e o Enter leva a página para outubro', async () => {
    abrir('/financeiro');
    const outubro = screen.getByRole('button', { name: /^Outubro de 2026, Entradas/ });
    act(() => outubro.focus());
    expect(screen.getAllByText('Outubro de 2026').length).toBeGreaterThan(0);
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('group', { name: 'O mês' })).toHaveTextContent('Outubro de 2026');
    expect(outubro).toHaveAttribute('aria-current', 'true');
  });

  it('CA-11.03 · a seta leva para novembro e volta; em dezembro, a seta para a direita fica desligada', async () => {
    abrir('/financeiro');
    expect(screen.getByRole('button', { name: 'O próximo mês ainda não começou' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Ver novembro' }));
    expect(screen.getByRole('group', { name: 'O mês' })).toHaveTextContent('Novembro de 2026');
    expect(numero('Saídas')).toHaveTextContent(brl(NOVEMBRO.saidas));
    expect(screen.getByRole('region', { name: 'Para onde foi o dinheiro' })).toHaveTextContent('Pessoas');
    await userEvent.click(screen.getByRole('button', { name: 'Ver dezembro' }));
    expect(screen.getByRole('group', { name: 'O mês' })).toHaveTextContent('Dezembro de 2026');
  });

  it('CA-11.04 · "Lançar" sem preencher mostra os erros, não lança nada e leva o foco para o Valor', async () => {
    abrir('/financeiro');
    const antes = linhas().length;
    await userEvent.click(screen.getByRole('button', { name: 'Novo lançamento' }));
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Lançar' }));
    expect(within(gaveta()).getByText('Digite o valor, maior que zero.')).toBeInTheDocument();
    expect(within(gaveta()).getByText(/Escreva o que foi/)).toBeInTheDocument();
    expect(within(gaveta()).getByText('Escolha a categoria.')).toBeInTheDocument();
    await act(() => new Promise((ok) => setTimeout(ok)));
    expect(within(gaveta()).getByLabelText('Valor')).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(linhas()).toHaveLength(antes);
  });

  it('CA-11.05 · a saída de R$ 89,90 paga hoje entra na lista, na data de hoje, e os números mudam', async () => {
    abrir('/financeiro');
    await userEvent.click(screen.getByRole('button', { name: 'Novo lançamento' }));
    await userEvent.type(within(gaveta()).getByLabelText('Valor'), '8990');
    expect(within(gaveta()).getByLabelText('Valor')).toHaveValue('89,90');
    await userEvent.type(within(gaveta()).getByLabelText('Descrição'), 'Servidor de testes');
    await escolher('Categoria', 'Ferramentas e assinaturas');
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Lançar' }));
    expect(screen.queryByRole('dialog', { name: 'Novo lançamento' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Servidor de testes' }).closest('tr')).toHaveTextContent('05/12');
    expect(numero('Saídas')).toHaveTextContent(brl(DEZEMBRO.saidas + 89.9));
    expect(numero('Resultado')).toHaveTextContent(brl(DEZEMBRO.resultado - 89.9));
    expect(screen.getByRole('status')).toHaveTextContent('Saída de R$ 89,90 lançada em Ferramentas e assinaturas.');
  });

  it('CA-11.06 · na entrada, a categoria mostra só as categorias de entrada', async () => {
    abrir('/financeiro?novo=1');
    await userEvent.click(within(gaveta()).getByLabelText(/^Entrada/));
    await userEvent.click(within(gaveta()).getByLabelText('Categoria'));
    const opcoes = within(gaveta()).getAllByRole('option').map((o) => o.textContent);
    expect(opcoes).toEqual(['Projetos', 'Acompanhamento', 'Outras entradas']);
  });

  it('CA-11.07 · a saída prevista para o dia 20 não entra nas Saídas e aparece nos próximos 30 dias', () => {
    abrir('/financeiro');
    const das = LANCAMENTOS.find((l) => l.id === 'das-dez')!;
    expect(DEZEMBRO.saidas).toBe(somasDoMes(TODOS.filter((l) => l.id !== das.id), '2026-12').saidas);
    // o bloco mostra os 5 mais próximos; o imposto do dia 20 é o sexto, e entra no total a pagar
    const proximos = screen.getByRole('region', { name: 'Próximos 30 dias' });
    expect(proximos).toHaveTextContent('R$ 1.361,50 a pagar');
    expect(proximos).toHaveTextContent('E mais 1 previsto');
    expect(screen.getByRole('link', { name: 'Imposto do mês (DAS)' }).closest('tr')).toHaveTextContent('Previsto');
  });

  it('CA-11.08 · a parcela de um contrato abre só para ver, com "Vem do contrato" e "Ver o contrato"', async () => {
    const roteador = abrir('/financeiro');
    const parcela = screen.getAllByRole('link', { name: /^Contrato .* · parcela/ })[0];
    await userEvent.click(parcela);
    const ficha = screen.getByRole('dialog', { name: parcela.textContent! });
    expect(ficha).toHaveTextContent('Vem do contrato');
    expect(within(ficha).queryByRole('textbox')).toBeNull();
    await userEvent.click(within(ficha).getByRole('button', { name: 'Ver o contrato' }));
    expect(roteador.state.location.pathname).toBe('/contratos');
  });

  it('CA-11.09 · marcar a hospedagem prevista como paga deixa a de janeiro prevista', async () => {
    abrir('/financeiro');
    const linha = screen.getByRole('link', { name: 'Hospedagem dos sistemas' }).closest('tr')!;
    expect(linha).toHaveTextContent('Previsto');
    await userEvent.click(within(linha).getByRole('button', { name: 'Mais ações: Hospedagem dos sistemas' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Marcar como pago' }));
    expect(screen.getByRole('link', { name: 'Hospedagem dos sistemas' }).closest('tr')).toHaveTextContent('Pago');
    expect(screen.getByRole('status')).toHaveTextContent('O de janeiro já está previsto.');
    expect(numero('Saídas')).toHaveTextContent(brl(DEZEMBRO.saidas + 89.9));
  });

  it('CA-11.10 · apagar tira o lançamento da lista e dos números, e o "Desfazer" traz de volta', async () => {
    abrir('/financeiro');
    const linha = screen.getByRole('link', { name: 'Anúncios no Instagram' }).closest('tr')!;
    await userEvent.click(within(linha).getByRole('button', { name: 'Mais ações: Anúncios no Instagram' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Apagar' }));
    const janela = screen.getByRole('dialog', { name: 'Apagar a saída de R$ 400,00?' });
    await userEvent.click(within(janela).getByRole('button', { name: 'Apagar' }));
    expect(screen.queryByRole('link', { name: 'Anúncios no Instagram' })).toBeNull();
    expect(numero('Saídas')).toHaveTextContent(brl(DEZEMBRO.saidas - 400));
    fireEvent.click(within(screen.getByRole('status')).getByRole('button', { name: 'Desfazer' }));
    expect(screen.getByRole('link', { name: 'Anúncios no Instagram' })).toBeInTheDocument();
    expect(numero('Saídas')).toHaveTextContent(brl(DEZEMBRO.saidas));
  });

  it('CA-11.11 · a aba "Saídas" mostra só as saídas, com a contagem', async () => {
    abrir('/financeiro');
    const saidas = TODOS.filter((l) => l.tipo === 'saida' && l.data.startsWith('2026-12')).length;
    const aba = screen.getByRole('tab', { name: new RegExp('^Saídas') });
    expect(aba).toHaveTextContent(String(saidas));
    await userEvent.click(aba);
    expect(linhas()).toHaveLength(saidas);
    linhas().forEach((l) => expect(l).toHaveTextContent('−'));
  });

  it('CA-11.12 · sem nenhum lançamento, aparece o primeiro uso', () => {
    abrir('/financeiro?estado=vazio');
    expect(screen.getByText('Nenhum lançamento ainda')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lançar a primeira saída' })).toBeInTheDocument();
  });
});
