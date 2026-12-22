import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 10 (2-especificacao/flows/10-novo-lead.md). O CA-10.10 (as larguras) é conferido na tela.
// A gaveta do novo lead fica no provedor dos leads e abre do Funil e da Lista; não tem rota própria.

const gaveta = () => screen.getByRole('dialog', { name: 'Novo lead' });
const campo = (nome: string) => within(gaveta()).getByLabelText(nome);
const linhas = () => screen.getAllByRole('row').slice(1);
/** Escolhe uma opção na Selecao da biblioteca: abre a lista e clica na opção. */
async function escolher(rotulo: string, opcao: string) {
  await userEvent.click(campo(rotulo));
  await userEvent.click(within(gaveta()).getByRole('option', { name: opcao }));
}

async function preencher(dados: Partial<Record<'Empresa' | 'Nome' | 'WhatsApp' | 'E-mail', string>> & { origem?: string }) {
  for (const [rotulo, valor] of Object.entries(dados)) if (rotulo !== 'origem' && valor) await userEvent.type(campo(rotulo), valor);
  if (dados.origem) await escolher('Origem', dados.origem);
}

describe('Fluxo 10 · Novo lead', () => {
  it('CA-10.01 · "Novo lead" na lista abre a gaveta do cadastro, com o foco na empresa', async () => {
    abrir('/leads');
    await userEvent.click(screen.getByRole('button', { name: 'Novo lead' }));
    expect(gaveta()).toBeInTheDocument();
    expect(campo('Empresa')).toHaveFocus();
  });

  it('CA-10.02 · enviar vazio mostra o erro de cada campo obrigatório, e o foco vai para o primeiro', async () => {
    abrir('/leads?novo=1');
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Cadastrar o lead' }));
    expect(within(gaveta()).getByText('Escreva o nome da empresa.')).toBeInTheDocument();
    expect(within(gaveta()).getByText('Escreva o nome de quem fala pela empresa.')).toBeInTheDocument();
    expect(within(gaveta()).getByText(/Escreva o WhatsApp ou o e-mail/)).toBeInTheDocument();
    expect(within(gaveta()).getByText(/Escolha de onde o lead veio/)).toBeInTheDocument();
    expect(campo('Empresa')).toHaveFocus();
  });

  it('CA-10.03 · o WhatsApp ganha a máscara enquanto a pessoa digita, e o DDD que não existe é barrado', async () => {
    abrir('/leads?novo=1');
    await userEvent.type(campo('WhatsApp'), '+55 21 98765-4321');
    expect(campo('WhatsApp')).toHaveValue('(21) 98765-4321');
    await userEvent.clear(campo('WhatsApp'));
    await preencher({ Empresa: 'Ótica Visão', Nome: 'Rita Alves', WhatsApp: '10987654321', origem: 'BDR' });
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Cadastrar o lead' }));
    expect(within(gaveta()).getByText(/O DDD 10 não existe/)).toBeInTheDocument();
    expect(campo('WhatsApp')).toHaveFocus();
  });

  it('CA-10.04 · o e-mail com erro de digitação mostra a sugestão, e "Usar" troca o endereço', async () => {
    abrir('/leads?novo=1');
    await userEvent.type(campo('E-mail'), 'rita@gmial.com');
    await userEvent.tab();
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Usar rita@gmail.com' }));
    expect(campo('E-mail')).toHaveValue('rita@gmail.com');
  });

  it('CA-10.05 · só com o e-mail, sem o WhatsApp, o lead é cadastrado', async () => {
    abrir('/leads?novo=1');
    await preencher({ Empresa: 'Ótica Visão', Nome: 'Rita Alves', 'E-mail': 'rita@oticavisao.com.br', origem: 'LinkedIn' });
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Cadastrar o lead' }));
    expect(screen.queryByRole('dialog', { name: 'Novo lead' })).not.toBeInTheDocument();
    expect(linhas()[0]).toHaveTextContent('Ótica Visão');
  });

  it('CA-10.06 · a empresa que já existe mostra o aviso, e "Abrir o lead" abre a gaveta do lead', async () => {
    abrir('/leads?novo=1');
    await userEvent.type(campo('Empresa'), 'construtora base forte ltda');
    const aviso = within(gaveta()).getByText('Esse lead já existe').closest('[role="status"]') as HTMLElement;
    expect(aviso).toHaveTextContent('Construtora Base Forte está em');
    expect(within(gaveta()).getByRole('button', { name: 'Cadastrar mesmo assim' })).toBeInTheDocument();
    await userEvent.click(within(aviso).getByRole('button', { name: 'Abrir o lead' }));
    expect(screen.getByRole('dialog', { name: 'Construtora Base Forte' })).toBeInTheDocument();
  });

  it('CA-10.07 · cadastrar fecha a gaveta, e o lead entra no topo da lista, em Lead frio, com o aviso', async () => {
    abrir('/leads?novo=1');
    await preencher({ Empresa: 'Padaria Pão Dourado', Nome: 'Marcos Lima', WhatsApp: '19981234567', origem: 'Indicação' });
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Cadastrar o lead' }));
    expect(linhas()[0]).toHaveTextContent('Padaria Pão Dourado');
    expect(linhas()[0]).toHaveTextContent('Lead frio');
    expect(linhas()[0]).toHaveTextContent('Indicação');
    expect(screen.getByRole('status')).toHaveTextContent('Padaria Pão Dourado entrou no funil, em Lead frio, com o Victor.');
  });

  it('CA-10.08 · no funil, o lead cadastrado em "Em conversa" aparece no topo da coluna, marcado', async () => {
    abrir('/funil?novo=1');
    await preencher({ Empresa: 'Pet Shop Bom Pelo', Nome: 'Carla Dias', WhatsApp: '31991234567', origem: 'Instagram' });
    await userEvent.click(within(gaveta()).getByRole('radio', { name: /Em conversa/ }));
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Cadastrar o lead' }));
    const coluna = screen.getByRole('heading', { name: /Em conversa/ }).closest('section') as HTMLElement;
    const primeiro = within(coluna).getAllByRole('article')[0];
    expect(primeiro).toHaveTextContent('Pet Shop Bom Pelo');
    expect(primeiro.className).toContain('kanban__cartao--novo');
  });

  it('CA-10.09 · fechar guarda o que foi digitado, e "Descartar" limpa', async () => {
    abrir('/leads');
    await userEvent.click(screen.getByRole('button', { name: 'Novo lead' }));
    await userEvent.type(campo('Empresa'), 'Ótica Visão');
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Novo lead' }));
    expect(campo('Empresa')).toHaveValue('Ótica Visão');
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Descartar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Novo lead' }));
    expect(campo('Empresa')).toHaveValue('');
  });

  it('CA-10.11 · "Cadastrar mais um" deixa a gaveta aberta, limpa a empresa e guarda a origem e o dono', async () => {
    abrir('/leads?novo=1');
    await preencher({ Empresa: 'Ótica Visão', Nome: 'Rita Alves', WhatsApp: '11987654321', origem: 'BDR' });
    await escolher('Dono', 'Gabriel');
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Cadastrar mais um' }));
    expect(gaveta()).toBeInTheDocument();
    expect(campo('Empresa')).toHaveValue('');
    expect(campo('Origem')).toHaveTextContent('BDR');
    expect(campo('Dono')).toHaveTextContent('Gabriel');
    expect(campo('Empresa')).toHaveFocus();
  });

  it('CA-10.12 · a triagem preenchida mostra a classificação do quiz, e "Pôr em Qualificado" muda a etapa', async () => {
    abrir('/leads?novo=1');
    await preencher({ Empresa: 'Ótica Visão', Nome: 'Rita Alves', WhatsApp: '11987654321', origem: 'Indicação' });
    await escolher('Pessoas na empresa', '6 a 20');
    await escolher('A maior dor hoje', 'Orçamento enviado, e o cliente some');
    await userEvent.type(campo('Como a dor aparece no dia a dia'), 'Manda o orçamento e o cliente some.');
    await escolher('Quem decide', 'Decide sozinho');
    await escolher('Quando quer resolver', 'Agora, neste mês');
    expect(within(gaveta()).getByRole('status')).toHaveTextContent('Qualificado');
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Pôr em Qualificado' }));
    expect(within(gaveta()).getByRole('radio', { name: /Qualificado/ })).toBeChecked();
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Cadastrar o lead' }));
    expect(linhas()[0]).toHaveTextContent('Qualificado');
    await userEvent.click(within(linhas()[0]).getByRole('link', { name: 'Ótica Visão' }));
    const lead = screen.getByRole('dialog', { name: 'Ótica Visão' });
    expect(within(lead).getByText('Orçamento enviado, e o cliente some')).toBeInTheDocument();
    expect(within(lead).getByText('Manda o orçamento e o cliente some.')).toBeInTheDocument();
  });

  it('CA-10.13 · o lead que chegou pelo quiz do site mostra as respostas na gaveta, e o sem triagem diz que ainda não respondeu', async () => {
    abrir('/leads?gaveta=vitta');
    const lead = screen.getByRole('dialog', { name: 'Clínica Vitta Odonto' });
    expect(within(lead).getByText('Agenda, falta e remarcação')).toBeInTheDocument();
    expect(within(lead).getByText('Decide sozinho')).toBeInTheDocument();
    expect(within(lead).getByText(/confirma consulta um paciente por vez/)).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('link', { name: 'Construtora Base Forte' }));
    expect(within(screen.getByRole('dialog', { name: 'Construtora Base Forte' })).getByText(/ainda não respondeu à triagem/)).toBeInTheDocument();
  });
});
