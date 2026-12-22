import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 15 (2-especificacao/flows/15-suporte.md): o ticket aberto no portal do cliente e a fila
// do suporte em Operações.

const linhas = () => screen.getAllByRole('row').slice(1);
const gaveta = () => screen.getByRole('dialog', { name: 'Abrir um ticket' });

async function escolher(campo: string, opcao: RegExp | string) {
  await userEvent.click(within(gaveta()).getByRole('combobox', { name: campo }));
  await userEvent.click(screen.getByRole('option', { name: opcao }));
}
async function preencher() {
  await escolher('Urgência', /^Alta/);
  await escolher('Motivo', /^Ajuste/);
  await escolher('Área do sistema', 'Orçamentos');
  await userEvent.type(within(gaveta()).getByLabelText('O que você precisa'), 'O botão de salvar o orçamento some no celular.');
}

// os pedidos digitados são lentos no jsdom: o tempo de cada teste é maior que o padrão
describe('Fluxo 15 · Suporte', { timeout: 20000 }, () => {
  it('CA-15.01 · "Abrir um ticket" abre a gaveta com os campos do pedido', async () => {
    abrir('/portal/suporte?cliente=alvo');
    await userEvent.click(screen.getByRole('button', { name: 'Abrir um ticket' }));
    const g = gaveta();
    for (const campo of ['Projeto', 'Urgência', 'Motivo', 'Área do sistema']) expect(within(g).getByRole('combobox', { name: campo })).toBeInTheDocument();
    expect(within(g).getByLabelText('O que você precisa')).toBeInTheDocument();
    expect(within(g).getByRole('group', { name: /Fotos/ })).toBeInTheDocument();
  });

  it('CA-15.02 · com um projeto só, o projeto já vem escolhido', () => {
    abrir('/portal/suporte?cliente=alvo&novo=1');
    expect(within(gaveta()).getByRole('combobox', { name: 'Projeto' })).toHaveTextContent('Orçamento das obras');
  });

  it('CA-15.03 · "Uma área que ainda não existe" pede o nome da área', async () => {
    abrir('/portal/suporte?cliente=alvo&novo=1');
    await escolher('Área do sistema', /Uma área que ainda não existe/);
    expect(within(gaveta()).getByLabelText('Como você chamaria essa área?')).toBeInTheDocument();
  });

  it('CA-15.04 · o pedido incompleto mostra os erros e não cria o ticket', async () => {
    abrir('/portal/suporte?cliente=alvo&novo=1');
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Enviar o ticket' }));
    const g = gaveta();
    expect(within(g).getByRole('combobox', { name: 'Urgência' })).toHaveAccessibleDescription(/urgência/);
    expect(within(g).getByRole('combobox', { name: 'Motivo' })).toHaveAccessibleDescription(/motivo/);
    expect(within(g).getByRole('combobox', { name: 'Área do sistema' })).toHaveAccessibleDescription(/área/);
    expect(within(g).getByLabelText('O que você precisa')).toHaveAccessibleDescription(/Descreva/);
    expect(screen.queryByText(/TK-0007/)).not.toBeInTheDocument();
  });

  it('CA-15.05 · o pedido completo entra no topo, com o código novo e a situação Aberto', async () => {
    abrir('/portal/suporte?cliente=alvo&novo=1');
    await preencher();
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Enviar o ticket' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(linhas()[0]).toHaveTextContent('TK-0007 · Ajuste');
    expect(linhas()[0]).toHaveTextContent('Aberto');
    expect(await screen.findByText('Ticket TK-0007 aberto. A equipe da HeptaCore já recebeu.')).toBeInTheDocument();
  });

  it('CA-15.06 · dois tickets em seguida têm códigos diferentes', async () => {
    abrir('/portal/suporte?cliente=alvo');
    for (let i = 0; i < 2; i++) {
      await userEvent.click(screen.getByRole('button', { name: 'Abrir um ticket' }));
      await preencher();
      await userEvent.click(within(gaveta()).getByRole('button', { name: 'Enviar o ticket' }));
    }
    expect(linhas()[0]).toHaveTextContent('TK-0008');
    expect(linhas()[1]).toHaveTextContent('TK-0007');
  });

  it('CA-15.07 · a foto de 8 MB não entra, e a mensagem diz o máximo', async () => {
    abrir('/portal/suporte?cliente=alvo&novo=1');
    const foto = new File(['x'], 'tela.png', { type: 'image/png' });
    Object.defineProperty(foto, 'size', { value: 8 * 1024 * 1024 });
    const entrada = gaveta().querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(entrada, foto);
    expect(within(gaveta()).getByRole('alert')).toHaveTextContent(/tela\.png não entrou: tem 8 MB, e o máximo é 5 MB/);
  });

  it('fechar a gaveta guarda o pedido, e "Descartar" limpa', async () => {
    abrir('/portal/suporte?cliente=alvo&novo=1');
    await userEvent.type(within(gaveta()).getByLabelText('O que você precisa'), 'Um texto guardado');
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Fechar o pedido' }));
    await userEvent.click(screen.getByRole('button', { name: 'Abrir um ticket' }));
    expect(within(gaveta()).getByLabelText('O que você precisa')).toHaveValue('Um texto guardado');
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Descartar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Abrir um ticket' }));
    expect(within(gaveta()).getByLabelText('O que você precisa')).toHaveValue('');
  });

  it('CA-15.08 · a fila mostra os tickets de todos os clientes, com o urgente aberto em cima', () => {
    abrir('/operacoes/suporte');
    expect(linhas()).toHaveLength(3);
    expect(linhas()[0]).toHaveTextContent('TK-0006');
    expect(linhas()[0]).toHaveTextContent('Urgente');
    expect(linhas()[0]).toHaveTextContent('Clínica Renova');
  });

  it('CA-15.09 · o filtro Urgente mostra só os urgentes', async () => {
    abrir('/operacoes/suporte?aba=todos');
    await userEvent.click(screen.getByRole('combobox', { name: 'Urgência' }));
    await userEvent.click(screen.getByRole('option', { name: 'Urgente' }));
    expect(linhas()).toHaveLength(1);
    expect(linhas()[0]).toHaveTextContent('TK-0006');
  });

  it('CA-15.10 · mudar a situação para Em andamento tira o ticket dos abertos e anota no histórico', async () => {
    abrir('/operacoes/suporte?ticket=TK-0005');
    const ficha = screen.getByRole('dialog', { name: /TK-0005/ });
    await userEvent.click(within(ficha).getByRole('combobox', { name: 'Situação' }));
    await userEvent.click(screen.getByRole('option', { name: 'Em andamento' }));
    expect(within(ficha).getByText(/Foi para Em andamento/)).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('link', { name: /TK-0005/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: /Em andamento/ }));
    expect(screen.getByRole('link', { name: /TK-0005/ })).toBeInTheDocument();
  });

  it('CA-15.11 · o ticket do cliente aparece na fila e na aba Suporte do projeto', async () => {
    const roteador = abrir('/portal/suporte?cliente=alvo&novo=1');
    await preencher();
    await userEvent.click(within(gaveta()).getByRole('button', { name: 'Enviar o ticket' }));
    await roteador.navigate('/clientes/alvo/projetos/alvo-orcamento?aba=suporte');
    expect(await screen.findByRole('link', { name: /TK-0007/ })).toBeInTheDocument();
    await roteador.navigate('/operacoes/suporte');
    expect(await screen.findByRole('link', { name: /TK-0007/ })).toBeInTheDocument();
  });
});
