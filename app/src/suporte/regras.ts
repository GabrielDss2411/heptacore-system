import type { TomDoSelo } from '@heptacore/componentes';
import type { Motivo, SituacaoDoTicket, Ticket, Urgencia } from '../dados/tipos';

// As regras do suporte (fluxo 15, 2-especificacao/flows/15-suporte.md): os nomes da urgência, do motivo e da situação,
// a ordem da fila (RN-15.07) e a conferência do pedido (RN-15.03 a RN-15.05).

export const URGENCIAS: Record<Urgencia, { nome: string; tom: TomDoSelo; detalhe: string; peso: number }> = {
  urgente: { nome: 'Urgente', tom: 'alerta', detalhe: 'O sistema ou a operação parou', peso: 0 },
  alta: { nome: 'Alta', tom: 'atencao', detalhe: 'Atrapalha o trabalho de hoje', peso: 1 },
  media: { nome: 'Média', tom: 'meio', detalhe: 'Precisa ser feito nos próximos dias', peso: 2 },
  baixa: { nome: 'Baixa', tom: 'neutro', detalhe: 'Pode esperar a próxima rodada', peso: 3 },
};
export const MOTIVOS: Record<Motivo, { nome: string; detalhe: string }> = {
  erro: { nome: 'Erro', detalhe: 'Algo que funcionava e parou, ou não faz o que devia' },
  ajuste: { nome: 'Ajuste', detalhe: 'Mudar algo que já existe' },
  funcionalidade: { nome: 'Nova funcionalidade', detalhe: 'Algo que o sistema ainda não faz' },
  duvida: { nome: 'Dúvida', detalhe: 'Como usar uma parte do sistema' },
};
export const SITUACOES: Record<SituacaoDoTicket, { nome: string; tom: TomDoSelo; peso: number }> = {
  aberto: { nome: 'Aberto', tom: 'inicio', peso: 0 },
  andamento: { nome: 'Em andamento', tom: 'fim', peso: 1 },
  concluido: { nome: 'Concluído', tom: 'ganho', peso: 2 },
};
/** A opção da área que ainda não existe (RN-15.04). */
export const AREA_NOVA = '__nova__';

/** A fila: a situação, depois a urgência (Urgente primeiro) e depois o mais antigo (RN-15.07). */
export const ordemDaFila = (a: Ticket, b: Ticket) =>
  SITUACOES[a.situacao].peso - SITUACOES[b.situacao].peso || URGENCIAS[a.urgencia].peso - URGENCIAS[b.urgencia].peso || a.abertoEm.localeCompare(b.abertoEm);
/** A lista do cliente: o mais novo primeiro. */
export const ordemDoCliente = (a: Ticket, b: Ticket) => b.abertoEm.localeCompare(a.abertoEm);

/** "05/12, 08:12". */
export const quando = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}, ${iso.slice(11, 16)}`;
/** O código seguinte, depois do maior que existe: TK-0007. */
export const proximoCodigo = (tickets: Ticket[]) =>
  'TK-' + String(Math.max(0, ...tickets.map((t) => Number(t.codigo.slice(3)) || 0)) + 1).padStart(4, '0');

/** O que o cliente preenche no pedido. */
export type PedidoDeTicket = {
  projeto: string;
  urgencia: Urgencia | '';
  motivo: Motivo | '';
  area: string;
  areaNova: string;
  descricao: string;
};
export const PEDIDO_VAZIO: PedidoDeTicket = { projeto: '', urgencia: '', motivo: '', area: '', areaNova: '', descricao: '' };
export type ErrosDoPedido = Partial<Record<'projeto' | 'urgencia' | 'motivo' | 'area' | 'areaNova' | 'descricao', string>>;
export const ORDEM_DOS_CAMPOS: (keyof ErrosDoPedido)[] = ['projeto', 'urgencia', 'motivo', 'area', 'areaNova', 'descricao'];

export function conferirPedido(p: PedidoDeTicket): ErrosDoPedido {
  const e: ErrosDoPedido = {};
  if (!p.projeto) e.projeto = 'Escolha o projeto do pedido.';
  if (!p.urgencia) e.urgencia = 'Escolha a urgência: ela diz à equipe o que fazer primeiro.';
  if (!p.motivo) e.motivo = 'Escolha o motivo do pedido.';
  if (!p.area) e.area = 'Escolha a área do sistema, ou "Uma área que ainda não existe".';
  else if (p.area === AREA_NOVA && p.areaNova.trim().length < 2) e.areaNova = 'Escreva como você chamaria essa área.';
  const n = p.descricao.trim().length;
  if (!n) e.descricao = 'Descreva o que você precisa.';
  else if (n < 20) e.descricao = 'Conte um pouco mais, com pelo menos 20 caracteres: o que acontece e onde.';
  return e;
}
