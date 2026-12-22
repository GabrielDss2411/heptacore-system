import type { Contrato } from '../dados/tipos';
import { HOJE_ISO } from '../carteira/regras';

// As regras do fluxo 11 · Financeiro (2-especificacao/flows/11-financeiro.md): o regime de caixa, as categorias fixas, as
// somas do mês e as parcelas dos contratos que entram sozinhas como entradas.

export type Tipo = 'entrada' | 'saida';

/** Um lançamento: uma entrada ou uma saída, paga ou prevista (RN-11.04). */
export type Lancamento = {
  id: string;
  tipo: Tipo;
  /** Em reais, com os centavos (89.9). Na stack, em centavos inteiros (RT-11.01). */
  valor: number;
  descricao: string;
  categoria: string;
  /** A data em que o dinheiro entrou ou saiu, ou a data prevista (AAAA-MM-DD). */
  data: string;
  pago: boolean;
  /** O cliente, só na entrada. */
  cliente?: string;
  /** A série do lançamento que se repete todo mês (RN-11.07). */
  serie?: string;
  /** A parcela de um contrato, que entra sozinha e não é editada aqui (RN-11.06). */
  contrato?: { id: string; numero: string };
};

/** As categorias fixas de cada tipo (RN-11.05). */
export const CATEGORIAS: Record<Tipo, string[]> = {
  entrada: ['Projetos', 'Acompanhamento', 'Outras entradas'],
  saida: ['Ferramentas e assinaturas', 'Pessoas', 'Impostos', 'Marketing e anúncios', 'Estrutura', 'Outras saídas'],
};
/** As categorias que são faturamento: o que entrou de clientes (RN-11.03). */
export const DE_CLIENTES = ['Projetos', 'Acompanhamento'];

export const MES_ATUAL = HOJE_ISO.slice(0, 7);
/** O primeiro mês com lançamento: as setas não voltam antes dele. */
export const PRIMEIRO_MES = '2026-07';

const NOMES_MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const mesDe = (iso: string) => iso.slice(0, 7);
export const nomeDoMes = (mes: string) => NOMES_MESES[+mes.slice(5, 7) - 1];
export const mesPorExtenso = (mes: string) => nomeDoMes(mes).replace(/^./, (c) => c.toUpperCase()) + ' de ' + mes.slice(0, 4);
export const mesCurto = (mes: string) => nomeDoMes(mes).slice(0, 3).replace(/^./, (c) => c.toUpperCase());
export function somarMeses(mes: string, n: number) {
  const d = new Date(+mes.slice(0, 4), +mes.slice(5, 7) - 1 + n, 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}
export const mesValido = (mes: string | null) => !!mes && /^\d{4}-\d{2}$/.test(mes) && mes >= PRIMEIRO_MES && mes <= MES_ATUAL;
/** Os últimos 6 meses até o mês atual (RN-11.09). */
export const ultimosMeses = (n = 6) => Array.from({ length: n }, (_, i) => somarMeses(MES_ATUAL, i - n + 1));

/** O valor em reais, sempre com os centavos (RN-11.13): R$ 1.297,00. */
export const brl = (v: number) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** O valor com o sinal: + na entrada e − na saída. */
export const comSinal = (l: Pick<Lancamento, 'tipo' | 'valor'>) => (l.tipo === 'entrada' ? '+ ' : '− ') + brl(l.valor);
/** O resultado, com o menos quando é negativo. */
export const resultado = (v: number) => (v < 0 ? '−' : '') + brl(Math.abs(v));
/** O valor curto do eixo do gráfico: R$ 12 mil. */
export const milCurto = (v: number) => (v ? 'R$ ' + (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : 'R$ 0');
export const dataCurtaIso = (iso: string) => iso.slice(8, 10) + '/' + iso.slice(5, 7);

/** A situação do lançamento: pago, previsto ou atrasado (o previsto que passou da data, RN-11.08). */
export function situacao(l: Lancamento): { nome: 'Pago' | 'Previsto' | 'Atrasado'; tom: 'neutro' | 'inicio' | 'alerta' } {
  if (l.pago) return { nome: 'Pago', tom: 'neutro' };
  if (l.data < HOJE_ISO) return { nome: 'Atrasado', tom: 'alerta' };
  return { nome: 'Previsto', tom: 'inicio' };
}

/** As somas de um mês, só com os pagos (RN-11.01 e RN-11.02). */
export function somasDoMes(lancamentos: Lancamento[], mes: string) {
  const pagos = lancamentos.filter((l) => l.pago && mesDe(l.data) === mes);
  const entradas = pagos.filter((l) => l.tipo === 'entrada').reduce((s, l) => s + l.valor, 0);
  const saidas = pagos.filter((l) => l.tipo === 'saida').reduce((s, l) => s + l.valor, 0);
  const clientes = pagos.filter((l) => l.tipo === 'entrada' && DE_CLIENTES.includes(l.categoria)).reduce((s, l) => s + l.valor, 0);
  return { entradas: centavos(entradas), saidas: centavos(saidas), resultado: centavos(entradas - saidas), clientes: centavos(clientes) };
}
const centavos = (v: number) => Math.round(v * 100) / 100;

/** As saídas pagas do mês por categoria, da maior para a menor (RN-11.10). */
export function saidasPorCategoria(lancamentos: Lancamento[], mes: string) {
  const pagas = lancamentos.filter((l) => l.pago && l.tipo === 'saida' && mesDe(l.data) === mes);
  const total = pagas.reduce((s, l) => s + l.valor, 0);
  return CATEGORIAS.saida
    .map((categoria) => {
      const daqui = pagas.filter((l) => l.categoria === categoria);
      const valor = centavos(daqui.reduce((s, l) => s + l.valor, 0));
      return { categoria, valor, quantos: daqui.length, parte: total ? (valor / total) * 100 : 0 };
    })
    .filter((c) => c.quantos > 0)
    .sort((a, b) => b.valor - a.valor);
}

/** Os previstos até 30 dias a partir de hoje, com os atrasados antes (RN-11.08 e 11.5.1). */
export function proximos30Dias(lancamentos: Lancamento[]) {
  const limite = new Date(+HOJE_ISO.slice(0, 4), +HOJE_ISO.slice(5, 7) - 1, +HOJE_ISO.slice(8, 10) + 30).toISOString().slice(0, 10);
  return lancamentos.filter((l) => !l.pago && l.data <= limite).sort((a, b) => a.data.localeCompare(b.data));
}

/** As parcelas dos contratos viram lançamentos (RN-11.06): a paga é uma entrada paga, e a que tem vencimento é uma prevista. */
export function lancamentosDosContratos(contratos: Contrato[]): Lancamento[] {
  return contratos.flatMap((k) =>
    k.parcelas.flatMap((p, i): Lancamento[] => {
      const data = p.paga ?? p.vence;
      if (!data) return [];
      return [{
        id: `contrato-${k.id}-${i + 1}`, tipo: 'entrada', valor: p.valor, categoria: 'Projetos', data, pago: !!p.paga, cliente: k.empresa,
        descricao: `Contrato ${k.numero} · parcela ${i + 1} de ${k.parcelas.length}`, contrato: { id: k.id, numero: k.numero },
      }];
    }),
  );
}

/** A próxima ocorrência de um lançamento que se repete: o mesmo dia do mês seguinte, prevista (RN-11.07). */
export function proximaOcorrencia(l: Lancamento): Lancamento {
  const [a, m, d] = l.data.split('-').map(Number);
  const ultimoDia = new Date(a, m + 1, 0).getDate();
  const data = new Date(a, m, Math.min(d, ultimoDia));
  const iso = data.getFullYear() + '-' + String(data.getMonth() + 1).padStart(2, '0') + '-' + String(data.getDate()).padStart(2, '0');
  return { ...l, id: `${l.serie}-${iso}`, data: iso, pago: false };
}

/** A conferência do lançamento (RN-11.04): o valor maior que zero, a descrição e a categoria. */
export function conferirLancamento(r: { valor: string; descricao: string; categoria: string; data: string }) {
  const erros: Partial<Record<'valor' | 'descricao' | 'categoria' | 'data', string>> = {};
  if (!(valorDoTexto(r.valor) > 0)) erros.valor = 'Digite o valor, maior que zero.';
  if (!r.descricao.trim()) erros.descricao = 'Escreva o que foi, como "Hospedagem dos sistemas".';
  if (!r.categoria) erros.categoria = 'Escolha a categoria.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.data)) erros.data = 'Escolha a data.';
  return erros;
}

/** O valor digitado, com a máscara de reais (os números viram centavos): "8990" vira "89,90". */
export function mascaraDeReais(digitado: string) {
  const digitos = digitado.replace(/\D/g, '').replace(/^0+/, '').slice(0, 11);
  if (!digitos) return '';
  return (Number(digitos) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
export const valorDoTexto = (texto: string) => Number(texto.replace(/\./g, '').replace(',', '.')) || 0;
export const textoDoValor = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
