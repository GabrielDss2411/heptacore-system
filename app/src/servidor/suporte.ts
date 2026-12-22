import type { Foto } from '@heptacore/componentes';
import type { Motivo, SituacaoDoTicket, Ticket, Urgencia } from '../dados/tipos';
import { emBrasilia } from './datas';
import { supabase } from './supabase';

// Os tickets do suporte (fluxo 15) no Supabase. O código (TK-0001), o cliente do ticket, quem abriu e o histórico de cada
// mudança são do banco (os gatilhos da migração). As fotos ficam no armazenamento privado "fotos-dos-tickets", em
// <cliente>/<ticket>/<arquivo>, e a tela recebe um endereço que vale por uma hora. Os testes trocam este arquivo pelo
// testes/servidor-falso-suporte.ts.

const BALDE = 'fotos-dos-tickets';
const UMA_HORA = 60 * 60;

/** O que o cliente pediu, já conferido (src/suporte/regras.ts). */
export type TicketNovo = { projeto: string; urgencia: Urgencia; motivo: Motivo; area: string; areaNova: boolean; descricao: string };

type LinhaTicket = {
  id: string; codigo: string; urgencia: Urgencia; motivo: Motivo; area: string; area_nova: boolean; descricao: string;
  situacao: SituacaoDoTicket; aberto_em: string; quem: string | null;
  projeto: { slug: string } | null; cliente: { slug: string } | null;
  fotos: { nome: string; tamanho: number; caminho: string }[];
  historico: { quando: string; texto: string }[];
};
const SELECAO = 'id, codigo, urgencia, motivo, area, area_nova, descricao, situacao, aberto_em, quem, projeto:projetos(slug), cliente:clientes(slug), fotos:ticket_fotos(nome, tamanho, caminho), historico:ticket_historico(quando, texto)';

function conferir<T>(r: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (r.error) throw new Error(r.error.message);
  if (r.data === null || r.data === undefined) throw new Error('O servidor não devolveu os dados.');
  return r.data;
}
/** "05/12, 08:12". */
const quando = (instante: string) => { const b = emBrasilia(instante); return `${b.data.slice(8, 10)}/${b.data.slice(5, 7)}, ${b.hora}`; };

async function paraTela(linhas: LinhaTicket[]): Promise<Ticket[]> {
  const caminhos = linhas.flatMap((t) => t.fotos.map((f) => f.caminho));
  const enderecos: Record<string, string> = {};
  if (caminhos.length) {
    const { data, error } = await supabase().storage.from(BALDE).createSignedUrls(caminhos, UMA_HORA);
    // sem o endereço, a foto aparece sem a miniatura, com o nome e o tamanho
    if (error) console.error(error);
    for (const x of data ?? []) if (x.path && x.signedUrl) enderecos[x.path] = x.signedUrl;
  }
  return linhas.map((t) => {
    const b = emBrasilia(t.aberto_em);
    return {
      codigo: t.codigo,
      projeto: t.projeto?.slug ?? '',
      cliente: t.cliente?.slug ?? '',
      urgencia: t.urgencia,
      motivo: t.motivo,
      area: t.area,
      areaNova: t.area_nova,
      descricao: t.descricao,
      fotos: t.fotos.map((f) => ({ nome: f.nome, tamanho: f.tamanho, url: enderecos[f.caminho] ?? '' })),
      situacao: t.situacao,
      abertoEm: `${b.data}T${b.hora}`,
      quem: t.quem ?? '',
      historico: [...t.historico].sort((a, c) => c.quando.localeCompare(a.quando)).map((h) => ({ quando: quando(h.quando), texto: h.texto })),
    };
  });
}

export async function lerTickets(): Promise<Ticket[]> {
  const linhas = conferir(await supabase().from('tickets').select(SELECAO).order('aberto_em', { ascending: false }).returns<LinhaTicket[]>());
  return paraTela(linhas);
}

/** O nome do arquivo no armazenamento: a posição e o nome sem acento nem espaço, para o caminho valer em qualquer sistema. */
const nomeSeguro = (i: number, nome: string) =>
  `${i + 1}-${nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '-').slice(-80)}`;

/**
 * Abre o ticket e manda as fotos. Devolve o ticket aberto e quantas fotos não foram: o ticket vale mesmo se uma foto
 * falhar, e a tela avisa.
 */
export async function criarTicket(novo: TicketNovo, fotos: Foto[]): Promise<{ ticket: Ticket; fotosPerdidas: number }> {
  const s = supabase();
  const p = conferir(await s.from('projetos').select('id, cliente_id').eq('slug', novo.projeto).single<{ id: string; cliente_id: string }>());
  const criado = conferir(
    await s.from('tickets')
      .insert({ projeto_id: p.id, cliente_id: p.cliente_id, urgencia: novo.urgencia, motivo: novo.motivo, area: novo.area, area_nova: novo.areaNova, descricao: novo.descricao })
      .select('id')
      .single<{ id: string }>(),
  );
  let fotosPerdidas = 0;
  for (const [i, f] of fotos.entries()) {
    if (!f.arquivo) { fotosPerdidas++; continue; }
    const caminho = `${p.cliente_id}/${criado.id}/${nomeSeguro(i, f.nome)}`;
    const envio = await s.storage.from(BALDE).upload(caminho, f.arquivo, { contentType: f.arquivo.type, upsert: false });
    const registro = envio.error ? envio : await s.from('ticket_fotos').insert({ ticket_id: criado.id, caminho, nome: f.nome, tamanho: f.tamanho, tipo: f.arquivo.type });
    if (registro.error) { console.error(registro.error); fotosPerdidas++; }
  }
  const linha = conferir(await s.from('tickets').select(SELECAO).eq('id', criado.id).single<LinhaTicket>());
  const [ticket] = await paraTela([linha]);
  return { ticket, fotosPerdidas };
}

/** Muda a situação ou a urgência; o banco grava o histórico. Só a equipe muda (as regras do banco). */
async function mudar(codigo: string, campos: { situacao?: SituacaoDoTicket; urgencia?: Urgencia }) {
  const linhas = conferir(await supabase().from('tickets').update(campos).eq('codigo', codigo).select('id'));
  if (!linhas?.length) throw new Error(`O ticket ${codigo} não foi encontrado, ou esta conta não pode mudá-lo.`);
}
export const mudarSituacao = (codigo: string, situacao: SituacaoDoTicket) => mudar(codigo, { situacao });
export const mudarUrgencia = (codigo: string, urgencia: Urgencia) => mudar(codigo, { urgencia });
