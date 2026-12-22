import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 7 (2-especificacao/flows/07-clientes.md). O CA-7.05 (a ficha do projeto) entra com o
// fluxo 8, e o CA-7.06 e o CA-7.12 (as larguras) são conferidos na tela.

const linhas = () => screen.getAllByRole('row').slice(1);
const aba = (nome: RegExp) => screen.getByRole('tab', { name: nome });

describe('Fluxo 7 · Clientes', () => {
  it('CA-7.01 · quem pede uma ligação aparece em cima, com "Ligar esta semana"', () => {
    abrir('/clientes');
    expect(linhas()[0]).toHaveTextContent('Clínica Renova');
    expect(linhas()[0]).toHaveTextContent('Ligar esta semana');
    expect(linhas()[1]).toHaveTextContent('Logística Vale Norte');
  });

  it('CA-7.02 e CA-7.04 · dois amarelos: "Atenção", o aviso de ligar e os marcos do dia 21', () => {
    abrir('/clientes/vale-norte');
    expect(screen.getByText('Atenção')).toBeInTheDocument();
    expect(screen.getByText(/Uso e resposta no amarelo: ligue para/)).toBeInTheDocument();
    const marcos = screen.getAllByRole('listitem').filter((li) => li.className.includes('marcos__item'));
    expect(marcos[0]).toHaveClass('marcos__item--feito');
    expect(marcos[1]).toHaveClass('marcos__item--feito');
    expect(marcos[2]).toHaveClass('marcos__item--atual');
    expect(marcos[2]).toHaveTextContent('Dia 30');
  });

  it('CA-7.03 · o resultado no vermelho vira "Em risco", e a aba "Pedem uma ligação" soma 1', async () => {
    const roteador = abrir('/clientes/alvo');
    await userEvent.click(screen.getByRole('combobox', { name: 'Resultado' }));
    await userEvent.click(screen.getByRole('option', { name: /^Vermelho/ }));
    expect(screen.getByText('Em risco')).toBeInTheDocument();
    await act(() => roteador.navigate('/clientes'));
    expect(aba(/Pedem uma ligação/)).toHaveTextContent('3');
  });

  it('CA-7.07 e CA-7.08 · o clique abre a página com a migalha e o caminho do lead ao cliente', async () => {
    const roteador = abrir('/clientes');
    await userEvent.click(screen.getByRole('link', { name: 'Engenharia Alvo' }));
    expect(roteador.state.location.pathname).toBe('/clientes/alvo');
    expect(screen.getByRole('navigation', { name: 'Você está em' })).toHaveTextContent('Engenharia Alvo');
    const caminho = within(screen.getByRole('region', { name: 'O caminho do cliente na HeptaCore' })).getAllByRole('listitem').map((li) => li.textContent);
    expect(caminho[0]).toContain('24/11');
    expect(caminho[1]).toContain('24/11');
    expect(caminho[2]).toContain('26/11');
    expect(caminho[3]).toContain('30/11');
    expect(caminho[4]).toContain('Dia 5 de 90');
    await act(() => roteador.navigate(-1));
    expect(roteador.state.location.pathname).toBe('/clientes');
  });

  it('CA-7.09 · o PDF da proposta abre numa aba nova', () => {
    abrir('/clientes/alvo?aba=documentos');
    const pdf = screen.getByRole('link', { name: /^PDF\s*de Apresentação da proposta$/ });
    expect(pdf).toHaveAttribute('target', '_blank');
  });

  it('CA-7.10 · marcar o W21 como enviado tira ele das prontas e soma 1 nas mensagens', async () => {
    abrir('/clientes/alvo?aba=mensagens');
    expect(aba(/Mensagens/)).toHaveTextContent('3');
    await userEvent.click(screen.getByRole('button', { name: 'Marcar como enviada' }));
    expect(aba(/Mensagens/)).toHaveTextContent('4');
    expect(screen.getByText('Nenhuma mensagem pronta para a fase do cliente agora.')).toBeInTheDocument();
    await userEvent.click(aba(/Histórico/));
    expect(within(screen.getByRole('tabpanel')).getAllByRole('listitem')[0]).toHaveTextContent('W21');
  });

  it('CA-7.11 · o cliente com o primeiro ganho tem o W26 pronto, com o resultado no texto', () => {
    abrir('/clientes/pilar?aba=mensagens');
    const w26 = screen.getByText('W26').closest('li')!;
    expect(w26).toHaveTextContent('o orçamento sai em 1 dia, e não em 4');
  });
});
