import { beforeEach, vi } from 'vitest';

// O src/servidor/carteira.ts de verdade, com um Supabase simulado: como as linhas do banco viram o que as telas mostram,
// e o que cada ação manda para o banco.
vi.unmock('./carteira');
const respostas: Record<string, unknown[]> = {};
const rpc = vi.fn();
const insert = vi.fn();
const consulta = (tabela: string) => {
  const q = {
    select: () => q, order: () => q, eq: () => q,
    returns: () => Promise.resolve({ data: respostas[tabela], error: null }),
    single: () => Promise.resolve({ data: { id: 'uuid-do-projeto' }, error: null }),
    insert: (linha: unknown) => { insert(tabela, linha); return Promise.resolve({ error: null }); },
  };
  return q;
};
vi.mock('./supabase', () => ({ supabase: () => ({ from: consulta, rpc }) }));
const carteira = await vi.importActual<typeof import('./carteira')>('./carteira');

const gabriel = { nome: 'Gabriel Vial', iniciais: 'GV' };
beforeEach(() => {
  vi.clearAllMocks();
  respostas.clientes = [{
    slug: 'alvo', empresa: 'Engenharia Alvo', contato: 'Ricardo Tavares', cargo: null, setor: 'Engenharia', cidade: null, origem: null,
    desde: '2026-11-30', fase: 'inicio', marcos: 1, saude_uso: 'verde', saude_resultado: 'amarelo', saude_resposta: 'verde', saude_relacao: 'vermelho',
    proximo_data: null, proximo_texto: null, primeiro_ganho: null, lead_slug: 'alvo', cs: gabriel,
    // 00:30 em UTC ainda é o dia anterior em Brasília
    historico: [{ quando: '2026-11-30T15:00:00Z', texto: 'Contrato assinado' }, { quando: '2026-12-05T00:30:00Z', texto: 'Indicou a Prisma' }],
  }];
  respostas.projetos = [
    { slug: 'alvo-orcamento', nome: 'Orçamento', tipo: 'Sistema', fase: 1, comecou: '2026-11-30', prazo: '2026-12-30', espera: null, no_ar: null,
      cliente: { slug: 'alvo' }, resp: null, historico: [], areas: [{ nome: 'Obras', ordem: 1 }, { nome: 'Orçamentos', ordem: 0 }],
      materiais: [{ id: 'm1', titulo: 'Vídeo', tipo: 'video', duracao: null, link: 'https://exemplo.com', criado_em: '2026-12-02T01:00:00Z' }] },
    { slug: 'interno-site', nome: 'Site', tipo: 'Site', fase: 2, comecou: '2026-11-10', prazo: '2026-12-18', espera: null, no_ar: null,
      cliente: null, resp: gabriel, historico: [], areas: [], materiais: [] },
  ];
  respostas.contratos = [
    { numero: '2026-007', projeto_nome: 'Prazos', tipo: 'Sistema', opcao: null, valor: 16800, estado: 'assinatura', aceite: null, enviado: '2026-12-04',
      assinado: null, empresa: 'Ferraz & Lemos', contato: 'Juliana', lead_slug: 'ferraz-lemos', cliente: null, resp: gabriel,
      parcelas: [{ ordem: 2, nome: 'Segunda', quando: 'Depois', valor: 5040, vence: null, paga: null }, { ordem: 1, nome: 'Entrada', quando: 'Na assinatura', valor: 6720, vence: null, paga: null }],
      historico: [] },
    { numero: '2026-006', projeto_nome: 'Orçamento', tipo: 'Sistema', opcao: 'Completo', valor: 18200, estado: 'vigente', aceite: '2026-11-28',
      enviado: '2026-11-28', assinado: '2026-11-30', empresa: null, contato: null, lead_slug: 'alvo',
      cliente: { slug: 'alvo', empresa: 'Engenharia Alvo', contato: 'Ricardo Tavares' }, resp: gabriel, parcelas: [], historico: [] },
  ];
});

describe('A carteira pelo Supabase', () => {
  it('o cliente: a saúde, o CS, o valor pela soma dos contratos e o histórico na hora de Brasília', async () => {
    const { clientes } = await carteira.lerCarteira();
    expect(clientes[0]).toMatchObject({
      id: 'alvo', cargo: '', valor: 18200, saude: { uso: 'verde', resultado: 'amarelo', resposta: 'verde', relacao: 'vermelho' },
      proximo: { data: '', texto: '' }, cs: { ini: 'GV', nome: 'Gabriel' }, lead: 'alvo',
    });
    expect(clientes[0].historico).toEqual([{ quando: '04/12', texto: 'Indicou a Prisma' }, { quando: '30/11', texto: 'Contrato assinado' }]);
  });

  it('o projeto: o interno sem cliente, o responsável vazio, as áreas na ordem e o material com a data', async () => {
    const { projetos, areas, materiais } = await carteira.lerCarteira();
    expect(projetos[0]).toMatchObject({ id: 'alvo-orcamento', cliente: 'alvo', resp: { ini: '', nome: '' } });
    expect(projetos[0].interno).toBeUndefined();
    expect(projetos[1]).toMatchObject({ id: 'interno-site', cliente: '', interno: true });
    expect(areas['alvo-orcamento']).toEqual(['Orçamentos', 'Obras']);
    expect(materiais['alvo-orcamento'][0]).toMatchObject({ id: 'm1', duracao: '', data: '2026-12-01' });
  });

  it('o contrato: o número como identificador, a empresa do lead e as parcelas na ordem', async () => {
    const { contratos } = await carteira.lerCarteira();
    expect(contratos[0]).toMatchObject({ id: '2026-007', empresa: 'Ferraz & Lemos', contato: 'Juliana', cliente: null, lead: 'ferraz-lemos', aceite: '' });
    expect(contratos[0].parcelas.map((x) => x.nome)).toEqual(['Entrada', 'Segunda']);
    expect(contratos[1]).toMatchObject({ empresa: 'Engenharia Alvo', cliente: 'alvo' });
  });

  it('uma falha na leitura vira erro, para a tela avisar', async () => {
    respostas.clientes = undefined as never;
    await expect(carteira.lerCarteira()).rejects.toThrow();
  });

  it('a parcela vai pela posição na lista, e o banco conta a ordem a partir de 1', async () => {
    rpc.mockResolvedValue({ error: null });
    await carteira.pagar('2026-006', 0, 'Entrada paga · Gabriel');
    expect(rpc).toHaveBeenCalledWith('carteira_pagar', { p_numero: '2026-006', p_ordem: 1, p_texto: 'Entrada paga · Gabriel' });
  });

  it('a ação recusada pelo banco vira erro', async () => {
    rpc.mockResolvedValue({ error: { message: 'Só a equipe da HeptaCore faz esta ação.' } });
    await expect(carteira.avancarProjeto('alvo-orcamento', 'x')).rejects.toThrow('Só a equipe');
  });

  it('o material novo entra no projeto certo', async () => {
    await carteira.adicionarMaterial('alvo-orcamento', { titulo: 'Manual', tipo: 'manual', duracao: '5 páginas', link: 'https://exemplo.com/m.pdf' });
    expect(insert).toHaveBeenCalledWith('materiais', { projeto_id: 'uuid-do-projeto', titulo: 'Manual', tipo: 'manual', duracao: '5 páginas', link: 'https://exemplo.com/m.pdf' });
  });
});
