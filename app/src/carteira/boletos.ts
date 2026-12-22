import type { TomDoSelo } from '@heptacore/componentes';
import type { Contrato } from '../dados/tipos';
import { dataCurta, dataDe, diasEntre } from '../leads/regras';
import { HOJE } from './regras';

// Os boletos do portal (fluxo 14, RN-14.05 e RN-14.06): cada parcela de um contrato é um boleto. A parcela com a data de
// vencimento já foi emitida (em aberto, vencida ou paga); a que espera uma etapa do projeto ainda não foi. Na stack, os
// boletos vêm do serviço de cobrança (RT-14.01), com a linha digitável e o PDF de verdade.

export type SituacaoDoBoleto = 'vencido' | 'aberto' | 'emitir' | 'pago';
export type Boleto = {
  id: string;
  parcela: string;
  contrato: string;
  projeto: string;
  valor: number;
  vence: string | null;
  paga: string | null;
  quando: string;
  situacao: SituacaoDoBoleto;
  linha: string;
};
export const SITUACOES_DO_BOLETO: Record<SituacaoDoBoleto, { nome: (b: Boleto) => string; tom: TomDoSelo; peso: number }> = {
  vencido: { nome: (b) => { const n = diasEntre(dataDe(b.vence!), HOJE); return `Vencido há ${n} ${n === 1 ? 'dia' : 'dias'}`; }, tom: 'alerta', peso: 0 },
  aberto: { nome: () => 'Em aberto', tom: 'meio', peso: 1 },
  emitir: { nome: () => 'Ainda não emitido', tom: 'neutro', peso: 2 },
  pago: { nome: (b) => `Pago em ${dataCurta(dataDe(b.paga!))}`, tom: 'ganho', peso: 3 },
};

/** Uma linha digitável fictícia, sempre a mesma para a mesma parcela. */
function linhaDigitavel(semente: string, valor: number) {
  let n = 7;
  const digitos = Array.from({ length: 33 }, (_, i) => { n = (n * 31 + semente.charCodeAt(i % semente.length) + i) % 9973; return String(n % 10); }).join('');
  const valorTexto = String(valor * 100).padStart(10, '0');
  const d = digitos;
  return `23793.${d.slice(0, 5)} ${d.slice(5, 10)}.${d.slice(10, 16)} ${d.slice(16, 21)}.${d.slice(21, 27)} ${d[27]} ${d.slice(28, 32)}${valorTexto}`;
}

export function boletosDe(contratos: Contrato[]): Boleto[] {
  return contratos.flatMap((k) =>
    k.parcelas.map((x, i) => {
      const situacao: SituacaoDoBoleto = x.paga ? 'pago' : !x.vence ? 'emitir' : diasEntre(dataDe(x.vence), HOJE) > 0 ? 'vencido' : 'aberto';
      return { id: `${k.id}-${i}`, parcela: x.nome, contrato: k.numero, projeto: k.projeto, valor: x.valor, vence: x.vence, paga: x.paga, quando: x.quando, situacao, linha: linhaDigitavel(k.numero + i, x.valor) };
    }),
  ).sort((a, b) => SITUACOES_DO_BOLETO[a.situacao].peso - SITUACOES_DO_BOLETO[b.situacao].peso || (a.vence ?? '9').localeCompare(b.vence ?? '9'));
}
