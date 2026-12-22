import type { Cliente, Contrato, Material, Pessoa, Projeto, Registro, Sinal } from '../dados/tipos';
import { emBrasilia } from './datas';
import { supabase } from './supabase';

// A carteira no Supabase: os clientes, os projetos (com as áreas e os materiais de treinamento) e os contratos, no
// formato que as telas já usam (src/dados/tipos.ts). As regras do banco (RLS) decidem o que cada um lê: a equipe lê
// tudo; o cliente, só o que é da empresa dele. As ações da equipe são funções do banco (supabase/migrations/), que mudam
// o registro e gravam o histórico juntos. Os testes trocam este arquivo pelo testes/servidor-falso-carteira.ts.

export type DadosDaCarteira = {
  clientes: Cliente[];
  /** Os projetos dos clientes e os internos (sem cliente), numa lista só. */
  projetos: Projeto[];
  areas: Record<string, string[]>;
  materiais: Record<string, Material[]>;
  contratos: Contrato[];
};

// ---------- as datas, na hora de Brasília ----------
/** "05/12", como o histórico das telas. */
const diaEMes = (instante: string) => { const d = emBrasilia(instante).data; return `${d.slice(8, 10)}/${d.slice(5, 7)}`; };
const registros = (lista: { quando: string; texto: string }[] | null | undefined): Registro[] =>
  [...(lista ?? [])].sort((a, b) => b.quando.localeCompare(a.quando)).map((h) => ({ quando: diaEMes(h.quando), texto: h.texto }));

type Perfil = { nome: string; iniciais: string } | null;
/** A pessoa da equipe pelo perfil; sem perfil (o cliente não lê o perfil da equipe, ou ninguém foi escolhido), fica vazia. */
const pessoa = (p: Perfil): Pessoa => (p ? { ini: p.iniciais, nome: p.nome.split(' ')[0] } : { ini: '', nome: '' });

/** Uma falha do servidor vira um erro com a mensagem dele, para o provedor avisar e recarregar. */
function conferir<T>(r: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (r.error) throw new Error(r.error.message);
  if (r.data === null || r.data === undefined) throw new Error('O servidor não devolveu os dados.');
  return r.data;
}

// ---------- a leitura ----------
type LinhaCliente = {
  slug: string; empresa: string; contato: string; cargo: string | null; setor: string | null; cidade: string | null;
  origem: string | null; desde: string | null; fase: Cliente['fase']; marcos: number;
  saude_uso: Sinal; saude_resultado: Sinal; saude_resposta: Sinal; saude_relacao: Sinal;
  proximo_data: string | null; proximo_texto: string | null; primeiro_ganho: string | null; lead_slug: string | null;
  cs: Perfil; historico: { quando: string; texto: string }[];
};
type LinhaProjeto = {
  slug: string; nome: string; tipo: string; fase: number; comecou: string; prazo: string; espera: string | null; no_ar: string | null;
  cliente: { slug: string } | null; resp: Perfil; historico: { quando: string; texto: string }[];
  areas: { nome: string; ordem: number }[];
  materiais: { id: string; titulo: string; tipo: Material['tipo']; duracao: string | null; link: string; criado_em: string }[];
};
type LinhaContrato = {
  numero: string; projeto_nome: string; tipo: string | null; opcao: string | null; valor: number; estado: Contrato['estado'];
  aceite: string | null; enviado: string | null; assinado: string | null; empresa: string | null; contato: string | null;
  lead_slug: string | null; cliente: { slug: string; empresa: string; contato: string } | null; resp: Perfil;
  parcelas: { ordem: number; nome: string; quando: string; valor: number; vence: string | null; paga: string | null }[];
  historico: { quando: string; texto: string }[];
};

export async function lerCarteira(): Promise<DadosDaCarteira> {
  const s = supabase();
  const [linhasC, linhasP, linhasK] = await Promise.all([
    s.from('clientes')
      .select('slug, empresa, contato, cargo, setor, cidade, origem, desde, fase, marcos, saude_uso, saude_resultado, saude_resposta, saude_relacao, proximo_data, proximo_texto, primeiro_ganho, lead_slug, cs:perfis!clientes_cs_id_fkey(nome, iniciais), historico:cliente_historico(quando, texto)')
      .order('desde', { ascending: false })
      .returns<LinhaCliente[]>()
      .then(conferir),
    s.from('projetos')
      .select('slug, nome, tipo, fase, comecou, prazo, espera, no_ar, cliente:clientes(slug), resp:perfis!projetos_responsavel_id_fkey(nome, iniciais), historico:projeto_historico(quando, texto), areas:projeto_areas(nome, ordem), materiais(id, titulo, tipo, duracao, link, criado_em)')
      .order('comecou', { ascending: false })
      .returns<LinhaProjeto[]>()
      .then(conferir),
    s.from('contratos')
      .select('numero, projeto_nome, tipo, opcao, valor, estado, aceite, enviado, assinado, empresa, contato, lead_slug, cliente:clientes(slug, empresa, contato), resp:perfis!contratos_responsavel_id_fkey(nome, iniciais), parcelas(ordem, nome, quando, valor, vence, paga), historico:contrato_historico(quando, texto)')
      .order('numero', { ascending: false })
      .returns<LinhaContrato[]>()
      .then(conferir),
  ]);

  const contratos: Contrato[] = linhasK.map((k) => ({
    // o número é único: ele é o identificador do contrato nas telas e no endereço
    id: k.numero,
    numero: k.numero,
    empresa: k.cliente?.empresa ?? k.empresa ?? '',
    contato: k.cliente?.contato ?? k.contato ?? '',
    projeto: k.projeto_nome,
    tipo: k.tipo ?? '',
    opcao: k.opcao ?? '',
    valor: Number(k.valor),
    estado: k.estado,
    aceite: k.aceite ?? '',
    enviado: k.enviado ?? '',
    assinado: k.assinado,
    parcelas: [...k.parcelas].sort((a, b) => a.ordem - b.ordem).map((x) => ({ nome: x.nome, quando: x.quando, valor: Number(x.valor), vence: x.vence, paga: x.paga })),
    historico: registros(k.historico),
    cliente: k.cliente?.slug ?? null,
    lead: k.lead_slug,
    resp: pessoa(k.resp),
  }));

  const clientes: Cliente[] = linhasC.map((c) => ({
    id: c.slug,
    empresa: c.empresa,
    contato: c.contato,
    cargo: c.cargo ?? '',
    setor: c.setor ?? '',
    cidade: c.cidade ?? '',
    origem: c.origem ?? '',
    desde: c.desde ?? '',
    // o valor da carteira é a soma dos contratos do cliente
    valor: contratos.filter((k) => k.cliente === c.slug).reduce((t, k) => t + k.valor, 0),
    fase: c.fase,
    marcos: c.marcos,
    saude: { uso: c.saude_uso, resultado: c.saude_resultado, resposta: c.saude_resposta, relacao: c.saude_relacao },
    proximo: { data: c.proximo_data ?? '', texto: c.proximo_texto ?? '' },
    historico: registros(c.historico),
    lead: c.lead_slug,
    primeiroGanho: c.primeiro_ganho,
    cs: pessoa(c.cs),
  }));

  const areas: Record<string, string[]> = {};
  const materiais: Record<string, Material[]> = {};
  const projetos: Projeto[] = linhasP.map((p) => {
    if (p.areas.length) areas[p.slug] = [...p.areas].sort((a, b) => a.ordem - b.ordem).map((a) => a.nome);
    if (p.materiais.length) {
      materiais[p.slug] = p.materiais.map((m) => ({ id: m.id, titulo: m.titulo, tipo: m.tipo, duracao: m.duracao ?? '', data: emBrasilia(m.criado_em).data, link: m.link }));
    }
    return {
      id: p.slug,
      nome: p.nome,
      cliente: p.cliente?.slug ?? '',
      tipo: p.tipo,
      fase: p.fase,
      comecou: p.comecou,
      prazo: p.prazo,
      resp: pessoa(p.resp),
      historico: registros(p.historico),
      espera: p.espera,
      noAr: p.no_ar,
      ...(p.cliente ? {} : { interno: true }),
    };
  });

  return { clientes, projetos, areas, materiais, contratos };
}

// ---------- as ações da equipe ----------
// as ações não devolvem dados: só o erro importa
const rpc = async (nome: string, args: Record<string, unknown>) => {
  const { error } = await supabase().rpc(nome, args);
  if (error) throw new Error(error.message);
};

export const mudarSaude = (cliente: string, sinal: keyof Cliente['saude'], nivel: Sinal, texto: string) =>
  rpc('carteira_mudar_saude', { p_cliente: cliente, p_sinal: sinal, p_nivel: nivel, p_texto: texto });
export const mudarFase = (cliente: string, fase: Cliente['fase'], texto: string) =>
  rpc('carteira_mudar_fase', { p_cliente: cliente, p_fase: fase, p_texto: texto });
export const avancarProjeto = (projeto: string, texto: string) => rpc('carteira_avancar_projeto', { p_projeto: projeto, p_texto: texto });
export const clienteRespondeu = (projeto: string, texto: string) => rpc('carteira_cliente_respondeu', { p_projeto: projeto, p_texto: texto });
export const assinar = (numero: string, texto: string) => rpc('carteira_assinar', { p_numero: numero, p_texto: texto });
/** A parcela pela posição na lista do contrato (a primeira é 0); no banco, a ordem começa em 1. */
export const pagar = (numero: string, parcela: number, texto: string) => rpc('carteira_pagar', { p_numero: numero, p_ordem: parcela + 1, p_texto: texto });
export const anotarContrato = (numero: string, texto: string) => rpc('carteira_anotar_contrato', { p_numero: numero, p_texto: texto });

/** Um material de treinamento novo no projeto (RN-13.06). */
export async function adicionarMaterial(projeto: string, m: Omit<Material, 'id' | 'data'>): Promise<void> {
  const s = supabase();
  const p = conferir(await s.from('projetos').select('id').eq('slug', projeto).single<{ id: string }>());
  const { error } = await s.from('materiais').insert({ projeto_id: p.id, titulo: m.titulo, tipo: m.tipo, duracao: m.duracao, link: m.link });
  if (error) throw new Error(error.message);
}
