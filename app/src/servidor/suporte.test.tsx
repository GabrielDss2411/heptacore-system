import { beforeEach, vi } from 'vitest';

// O src/servidor/suporte.ts de verdade, com um Supabase simulado: os tickets na hora de Brasília, as fotos com o endereço
// temporário e o envio das fotos do ticket novo.
vi.unmock('./suporte');
const linhaTicket = {
  id: 't1', codigo: 'TK-0007', urgencia: 'alta', motivo: 'ajuste', area: 'Orçamentos', area_nova: false, descricao: 'O botão some no celular.',
  situacao: 'aberto', aberto_em: '2026-12-05T11:12:00Z', quem: 'Ricardo Tavares', projeto: { slug: 'alvo-orcamento' }, cliente: { slug: 'alvo' },
  fotos: [{ nome: 'tela.png', tamanho: 1000, caminho: 'c1/t1/1-tela.png' }],
  historico: [{ quando: '2026-12-05T11:12:00Z', texto: 'Ticket aberto' }, { quando: '2026-12-05T12:00:00Z', texto: 'Foi para Em andamento' }],
};
const upload = vi.fn();
const inserts: [string, unknown][] = [];
let mudadas: unknown[] = [];
const consulta = (tabela: string) => {
  const q = {
    select: () => q, order: () => q, eq: () => q,
    returns: () => Promise.resolve({ data: [linhaTicket], error: null }),
    single: () => Promise.resolve({ data: tabela === 'projetos' ? { id: 'p1', cliente_id: 'c1' } : linhaTicket, error: null }),
    insert: (linha: unknown) => { inserts.push([tabela, linha]); return Object.assign(Promise.resolve({ error: null }), { select: () => ({ single: () => Promise.resolve({ data: { id: 't1' }, error: null }) }) }); },
    update: () => ({ eq: () => ({ select: () => Promise.resolve({ data: mudadas, error: null }) }) }),
  };
  return q;
};
const storage = {
  from: () => ({
    createSignedUrls: (caminhos: string[]) => Promise.resolve({ data: caminhos.map((path) => ({ path, signedUrl: `https://assinado/${path}` })), error: null }),
    upload,
  }),
};
vi.mock('./supabase', () => ({ supabase: () => ({ from: consulta, storage }) }));
const suporte = await vi.importActual<typeof import('./suporte')>('./suporte');

beforeEach(() => {
  vi.clearAllMocks();
  inserts.length = 0;
  upload.mockResolvedValue({ error: null });
});

describe('Os tickets pelo Supabase', () => {
  it('o ticket: a hora de Brasília, a foto com o endereço temporário e o histórico do mais novo para o mais antigo', async () => {
    const [t] = await suporte.lerTickets();
    expect(t).toMatchObject({ codigo: 'TK-0007', projeto: 'alvo-orcamento', cliente: 'alvo', abertoEm: '2026-12-05T08:12', quem: 'Ricardo Tavares', areaNova: false });
    expect(t.fotos).toEqual([{ nome: 'tela.png', tamanho: 1000, url: 'https://assinado/c1/t1/1-tela.png' }]);
    expect(t.historico.map((h) => h.quando)).toEqual(['05/12, 09:00', '05/12, 08:12']);
  });

  it('o ticket novo manda cada foto para a pasta do cliente e do ticket, com o nome sem acento', async () => {
    const arquivo = new File(['x'], 'Medição da obra.png', { type: 'image/png' });
    const r = await suporte.criarTicket(
      { projeto: 'alvo-orcamento', urgencia: 'alta', motivo: 'ajuste', area: 'Orçamentos', areaNova: false, descricao: 'O botão some no celular.' },
      [{ id: 'f1', nome: 'Medição da obra.png', tamanho: 1, url: '', arquivo }],
    );
    expect(upload).toHaveBeenCalledWith('c1/t1/1-Medicao-da-obra.png', arquivo, { contentType: 'image/png', upsert: false });
    expect(inserts.map(([tabela]) => tabela)).toEqual(['tickets', 'ticket_fotos']);
    expect(r.fotosPerdidas).toBe(0);
  });

  it('a foto que não subiu é contada, e o ticket vale do mesmo jeito', async () => {
    upload.mockResolvedValue({ error: { message: 'grande demais' } });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const r = await suporte.criarTicket(
      { projeto: 'alvo-orcamento', urgencia: 'baixa', motivo: 'duvida', area: 'Obras', areaNova: false, descricao: 'Uma dúvida sobre as obras.' },
      [{ id: 'f1', nome: 'a.png', tamanho: 1, url: '', arquivo: new File(['x'], 'a.png', { type: 'image/png' }) }],
    );
    expect(r.fotosPerdidas).toBe(1);
    expect(r.ticket.codigo).toBe('TK-0007');
    expect(inserts.map(([tabela]) => tabela)).toEqual(['tickets']);
  });

  it('a mudança que não achou o ticket (ou que esta conta não pode fazer) vira erro', async () => {
    mudadas = [];
    await expect(suporte.mudarSituacao('TK-0007', 'concluido')).rejects.toThrow('não foi encontrado');
    mudadas = [{ id: 't1' }];
    await expect(suporte.mudarSituacao('TK-0007', 'concluido')).resolves.toBeUndefined();
  });
});
