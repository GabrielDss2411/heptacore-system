import type { TomDoSelo } from '@heptacore/componentes';
import type { Cliente, Contrato, Parcela, Projeto, Sinal } from '../dados/tipos';
import { dataCurta, dataDe, diasEntre } from '../leads/regras';

// As regras da carteira (os clientes, os projetos e os contratos), as mesmas do protótipo (4-prototipo/sistema/js/sistema.js):
// a saúde do cliente (playbook 7.2), o plano dos primeiros 90 dias (7.1), as seis etapas do Método Hepta e a situação do contrato.

/** O dia de hoje em Brasília (AAAA-MM-DD). A carteira, o portal e o Financeiro usam o dia de verdade, porque os dados vêm
 *  do banco; os leads, ainda com os dados de exemplo, continuam em 05/12 (src/leads/regras.ts). Os testes fixam 05/12. */
export const HOJE_ISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export const HOJE = dataDe(HOJE_ISO);
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
/** "Seg, 07/12". */
export const comDia = (d: Date) => `${SEMANA[d.getDay()].replace(/^./, (c) => c.toUpperCase())}, ${dataCurta(d)}`;
export const ano = (iso: string) => dataCurta(dataDe(iso)) + '/' + iso.slice(0, 4);
export const milSempre = (v: number) => 'R$ ' + (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil';
export const dois = (n: number) => String(n).padStart(2, '0');
export const primeiroNome = (nome: string) => nome.split(' ')[0];

// ---------- a saúde do cliente (playbook 7.2) ----------
export const SINAIS: Record<keyof Cliente['saude'], [string, Record<Sinal, string>]> = {
  uso: ['Uso', { verde: 'A equipe usa todo dia', amarelo: 'Usa às vezes', vermelho: 'Voltou para a planilha' }],
  resultado: ['Resultado', { verde: 'O número melhorou', amarelo: 'Igual', vermelho: 'Piorou ou não foi medido' }],
  resposta: ['Resposta', { verde: 'Responde no mesmo dia', amarelo: 'Demora dias', vermelho: 'Some' }],
  relacao: ['Relação', { verde: 'Pede coisas novas', amarelo: 'Neutro', vermelho: 'Reclama ou fala em cancelar' }],
};
export const NIVEIS: Record<Sinal, string> = { verde: 'Verde', amarelo: 'Amarelo', vermelho: 'Vermelho' };

/** Dois amarelos ou um vermelho pedem uma ligação na mesma semana. */
export function saude(c: Cliente): { nome: string; tom: TomDoSelo; ligar: boolean } {
  const v = Object.values(c.saude);
  if (v.includes('vermelho')) return { nome: 'Em risco', tom: 'alerta', ligar: true };
  if (v.filter((x) => x === 'amarelo').length >= 2) return { nome: 'Atenção', tom: 'atencao', ligar: true };
  return { nome: 'Saudável', tom: 'ganho', ligar: false };
}
export function motivoDaLigacao(c: Cliente) {
  const chaves = Object.keys(c.saude) as (keyof Cliente['saude'])[];
  const vermelhos = chaves.filter((k) => c.saude[k] === 'vermelho').map((k) => SINAIS[k][0].toLowerCase());
  const amarelos = chaves.filter((k) => c.saude[k] === 'amarelo').map((k) => SINAIS[k][0].toLowerCase());
  const porque = vermelhos.length ? `${vermelhos.join(' e ')} no vermelho` : `${amarelos.join(' e ')} no amarelo`;
  return `${porque.replace(/^./, (x) => x.toUpperCase())}: ligue para ${c.contato} esta semana. Uma ligação, e não uma mensagem.`;
}

// ---------- o plano dos primeiros 90 dias (playbook 7.1) e as fases do cliente ----------
export const MARCOS: [number, string][] = [
  [0, 'Boas-vindas (E17) e o grupo do projeto no WhatsApp'],
  [7, 'A reunião de início: os objetivos, os acessos e o cronograma'],
  [30, 'A primeira entrega no ar e o treinamento da equipe'],
  [30, 'A primeira revisão: o que mudou, com número'],
  [60, 'O ajuste e a segunda entrega'],
  [90, 'A revisão de resultado, o depoimento e a indicação'],
];
export const FASES: Record<Cliente['fase'], string> = { inicio: 'Em início', ativo: 'Ativo', expansao: 'Expansão' };
export const diaDoCliente = (c: Cliente) => diasEntre(dataDe(c.desde), HOJE);

// ---------- as seis etapas do Método Hepta (site:textos/copy.html, seção do método) ----------
export const ETAPAS_HEPTA: [string, string][] = [
  ['Diagnóstico', 'Escutamos a dor e entendemos como a empresa funciona.'],
  ['Desenho', 'A solução para aquela dor e o resultado combinado por escrito.'],
  ['Construção', 'A tecnologia feita a partir do processo, com cada entrega acompanhada.'],
  ['Integração', 'A ligação com o que a empresa já usa: o WhatsApp, o Pix, a nota fiscal.'],
  ['Treinamento', 'As pessoas passam a usar com autonomia, nas tarefas do dia a dia.'],
  ['Acompanhamento', 'Medimos se a dor diminuiu e evoluímos a solução.'],
];
export function situacaoDoProjeto(x: Projeto): { nome: string; tom: TomDoSelo; grupo: 'noar' | 'andamento'; atrasado?: boolean } {
  if (x.fase >= 5) return { nome: `No ar desde ${dataCurta(dataDe(x.noAr!))}`, tom: 'ganho', grupo: 'noar' };
  if (x.espera) return { nome: 'Esperando o cliente', tom: 'atencao', grupo: 'andamento' };
  const falta = diasEntre(HOJE, dataDe(x.prazo));
  if (falta < 0) return { nome: `Atrasado há ${-falta} ${falta === -1 ? 'dia' : 'dias'}`, tom: 'alerta', grupo: 'andamento', atrasado: true };
  return { nome: falta === 0 ? 'Entrega hoje' : `Em dia · faltam ${falta} ${falta === 1 ? 'dia' : 'dias'}`, tom: 'meio', grupo: 'andamento' };
}

/** A situação com as palavras do cliente, no portal (RN-14.04): o atraso vira "Nova data a combinar". */
export function situacaoParaCliente(x: Projeto): { nome: string; tom: TomDoSelo } {
  if (x.fase >= 5) return { nome: `No ar desde ${dataCurta(dataDe(x.noAr!))}`, tom: 'ganho' };
  if (x.espera) return { nome: 'Esperando você', tom: 'atencao' };
  if (diasEntre(HOJE, dataDe(x.prazo)) < 0) return { nome: 'Nova data a combinar', tom: 'atencao' };
  return { nome: `Em dia · fica pronto em ${dataCurta(dataDe(x.prazo))}`, tom: 'meio' };
}

// ---------- o contrato (fluxo 9) ----------
export const abertas = (k: Contrato) => k.parcelas.filter((x) => !x.paga);
export const vencida = (x: Parcela) => !x.paga && !!x.vence && diasEntre(dataDe(x.vence), HOJE) > 0;
export const recebido = (k: Contrato) => k.parcelas.filter((x) => x.paga).reduce((s, x) => s + x.valor, 0);
/** Aguardando a assinatura, com parcela vencida, vigente (com parcela a receber) ou quitado. */
export function situacaoDoContrato(k: Contrato): { nome: string; tom: TomDoSelo; ordem: number } {
  if (k.estado === 'assinatura') return { nome: 'Aguardando assinatura', tom: 'inicio', ordem: 0 };
  if (k.parcelas.some(vencida)) return { nome: 'Parcela vencida', tom: 'alerta', ordem: 1 };
  if (abertas(k).length) return { nome: 'Vigente', tom: 'meio', ordem: 2 };
  return { nome: 'Quitado', tom: 'ganho', ordem: 3 };
}
/** A próxima parcela: a vencida primeiro, depois a que tem data, depois a que espera uma etapa do projeto. */
export function proximaParcela(k: Contrato) {
  const x = [...abertas(k)].sort((a, b) => Number(vencida(b)) - Number(vencida(a)) || (a.vence ? 0 : 1) - (b.vence ? 0 : 1))[0];
  if (!x) return null;
  if (k.estado === 'assinatura') return { x, quando: 'Na assinatura' };
  if (vencida(x)) {
    const n = diasEntre(dataDe(x.vence!), HOJE);
    return { x, quando: `Vencida há ${n} ${n === 1 ? 'dia' : 'dias'}`, alerta: true };
  }
  if (x.vence) return { x, quando: 'Vence em ' + dataCurta(dataDe(x.vence)) };
  return { x, quando: x.quando };
}
