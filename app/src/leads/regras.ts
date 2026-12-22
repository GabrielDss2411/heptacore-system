import type { TomDoSelo } from '@heptacore/componentes';
import type { Etapa, Lead, Pessoa } from '../dados/tipos';

// As regras e os textos dos leads, os mesmos do protótipo (4-prototipo/sistema/js/sistema.js), para o funil, a lista,
// os diagnósticos e as propostas. As etapas, os donos e os motivos vêm do comercial:vendas/processo-de-vendas.md.

/** Protótipo: o mesmo dia dos dados fictícios. Na stack, é o dia de hoje. */
export const HOJE = new Date(2026, 11, 5);
export const ETAPAS: Etapa[] = ['frio', 'conversa', 'qualificado', 'marcado', 'feito', 'proposta', 'ganho'];
export const NOMES: Record<Etapa | 'perdido', string> = {
  frio: 'Lead frio', conversa: 'Em conversa', qualificado: 'Qualificado', marcado: 'Diagnóstico marcado',
  feito: 'Diagnóstico feito', proposta: 'Proposta', ganho: 'Ganho', perdido: 'Perdidos',
};
const TOM: Partial<Record<Etapa, TomDoSelo>> = { conversa: 'inicio', qualificado: 'inicio', marcado: 'meio', feito: 'meio', proposta: 'fim', ganho: 'ganho' };
export const NOTA = { quem: 'Quem vem na conversa', problema: 'O problema, nas palavras do lead', usa: 'O que já usa hoje', momento: 'O momento', perguntou: 'O que perguntou' };
export const PESSOAS: Record<string, Pessoa> = { Victor: { ini: 'VM', nome: 'Victor' }, Gabriel: { ini: 'GA', nome: 'Gabriel' } };
/** As etapas em que o lead é do closer (RN-3.02): nelas, o dono passa a ser quem conduz o diagnóstico. */
export const DO_CLOSER: Etapa[] = ['marcado', 'feito', 'proposta', 'ganho'];
/** As origens do lead (playbook, parte 11.2, com a rede de contatos da parte 4.6), na lista, nos filtros e no cadastro. */
export const ORIGENS = ['Google', 'ChatGPT', 'Instagram', 'LinkedIn', 'Indicação', 'Rede de contatos', 'BDR'];
/** Os segmentos, os mesmos do quiz de triagem do site (exemplos do comercial:vendas/icps-heptacore.md). */
export const SEGMENTOS = ['Clínica ou consultório', 'Loja, restaurante ou comércio', 'Transportadora ou distribuidora',
  'Escritório de contabilidade, advocacia ou engenharia', 'Oficina ou prestador de serviço', 'Agência ou serviço para outras empresas', 'Outro segmento'];
/** O tamanho da equipe, as mesmas faixas do quiz de triagem. */
export const EQUIPES = ['Só eu', '2 a 5', '6 a 20', '21 a 50', 'Mais de 50'];
/** "12 pessoas", "Só o dono": o tamanho da equipe para ler. */
export const equipeParaLer = (equipe: string) => (!equipe ? '' : equipe === 'Só eu' ? 'Só o dono' : equipe + ' pessoas');
export const MOTIVOS = [
  { valor: 'Preço', detalhe: 'Achou caro ou não tem a verba agora' },
  { valor: 'Momento', detalhe: 'Não é a hora, ou faltou ao diagnóstico' },
  { valor: 'Concorrente', detalhe: 'Fechou com outra empresa' },
  { valor: 'Sem resposta', detalhe: 'Parou de responder' },
  { valor: 'Fora do perfil', detalhe: 'Não é o cliente da HeptaCore' },
];

/** O lead como as telas mexem nele: além dos dados, o que só existe enquanto a pessoa usa a tela. */
export type LeadVivo = Lead & { novo?: boolean; confirmou?: boolean; nota?: Lead['nota'] & { texto?: string } };

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const dois = (n: number) => String(n).padStart(2, '0');
export const dataCurta = (d: Date) => dois(d.getDate()) + '/' + dois(d.getMonth() + 1);
export const dataLonga = (d: Date) => dataCurta(d) + '/' + d.getFullYear();
export const dataDe = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d);
};
export const somarDias = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const diasEntre = (de: Date, ate: Date) => Math.round((ate.getTime() - de.getTime()) / 86400000);
export const diaDaSemana = (d: Date) => `${DIAS[d.getDay()]}, ${dataCurta(d)}`;
export const hora = (h: string) => {
  const [hh, mm] = h.split(':');
  return `${+hh}h${mm}`;
};
/** "qua, 09/12, às 14h": o dia e a hora de um diagnóstico. */
export const quando = (dg: { data: string; hora: string }) => {
  const dt = dataDe(dg.data);
  const [h, min] = dg.hora.split(':');
  return `${DIAS[dt.getDay()]}, ${dataCurta(dt)}, às ${+h}h${min !== '00' ? min : ''}`;
};
export const distancia = (d: Date) => {
  const n = diasEntre(HOJE, d);
  return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : n === -1 ? 'ontem' : n > 0 ? `em ${n} dias` : `há ${-n} dias`;
};
export const maiuscula = (t: string) => t.replace(/^./, (c) => c.toUpperCase());
export const reais = (v: number) => 'R$ ' + v.toLocaleString('pt-BR');
export const mil = (v: number) => (v ? 'R$ ' + (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : 'R$ 0');
export const semAcento = (t: string) => (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** O selo da etapa, igual na lista e na gaveta: o perdido diz o motivo, e o lead sem resposta fica em alerta (RN-2.06). */
export function seloDoLead(l: LeadVivo): { tom: TomDoSelo; texto: string } {
  if (l.perdido) return { tom: 'neutro', texto: 'Perdido · ' + l.perdido.motivo };
  if (l.etapa === 'conversa' && l.semResposta) return { tom: 'alerta', texto: 'Sem resposta' };
  if (l.etapa === 'marcado' && l.remarcar) return { tom: 'alerta', texto: 'Faltou ao diagnóstico' };
  return { tom: TOM[l.etapa] ?? 'neutro', texto: NOMES[l.etapa] };
}
