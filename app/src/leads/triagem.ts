import type { TomDoSelo } from '@heptacore/componentes';
import type { Triagem } from '../dados/tipos';

// As respostas do quiz de triagem do site (site:site/agendar.html), com os mesmos valores e os mesmos textos, para o lead
// que chega pelo site e o cadastrado à mão (fluxo 10) terem as mesmas informações. A classificação é a do site
// (site:site/script.js, "triagem"), pelo PDMI do comercial:vendas/processo-comercial.md.

type Opcao = { valor: string; texto: string };

export const PORTAS: Opcao[] = [
  { valor: 'dor', texto: 'Quer resolver uma dor' },
  { valor: 'demanda', texto: 'Tem uma demanda' },
];
export const DORES: Opcao[] = [
  { valor: 'sobrecarga', texto: 'Tudo passa por mim, e eu vivo sobrecarregado' },
  { valor: 'whatsapp', texto: 'WhatsApp bagunçado, e cliente se perdendo' },
  { valor: 'informacao', texto: 'Informação espalhada em planilha, caderno e cabeça' },
  { valor: 'processo', texto: 'Equipe sem processo, apagando incêndio' },
  { valor: 'dinheiro', texto: 'Dinheiro sem visibilidade: não sei se dá lucro' },
  { valor: 'agenda', texto: 'Agenda, falta e remarcação' },
  { valor: 'orcamento', texto: 'Orçamento enviado, e o cliente some' },
  { valor: 'outra', texto: 'Outra dor' },
];
export const DECISORES: Opcao[] = [
  { valor: 'eu', texto: 'Decide sozinho' },
  { valor: 'socio', texto: 'Decide junto com um sócio' },
  { valor: 'outra', texto: 'Outra pessoa decide' },
];
export const MOMENTOS: Opcao[] = [
  { valor: 'agora', texto: 'Agora, neste mês' },
  { valor: '3-meses', texto: 'Nos próximos 3 meses' },
  { valor: 'pesquisando', texto: 'Ainda está pesquisando' },
];
export const INVESTIMENTOS: Opcao[] = [
  { valor: 'tem-ideia', texto: 'Já tem uma ideia de quanto investir' },
  { valor: 'descobrir', texto: 'Quer descobrir no diagnóstico' },
];

/** O texto de uma resposta ("agora" → "Agora, neste mês"). */
export const textoDe = (lista: Opcao[], valor?: string) => lista.find((o) => o.valor === valor)?.texto ?? '';

export type Resultado = 'qualificado' | 'nutricao' | 'fora-do-perfil';
export const RESULTADOS: Record<Resultado, { texto: string; tom: TomDoSelo; explica: string }> = {
  qualificado: { texto: 'Qualificado', tom: 'ganho', explica: 'Quem decide está na conversa, e o momento é agora ou nos próximos 3 meses.' },
  nutricao: { texto: 'Nutrição', tom: 'meio', explica: 'Ainda não decide ou não é o momento: volta a ser contatado em 60 dias.' },
  'fora-do-perfil': { texto: 'Fora do perfil', tom: 'neutro', explica: 'Menos de 6 pessoas na equipe, abaixo do cliente mínimo.' },
};

/**
 * A classificação do quiz: fora do perfil abaixo de 6 pessoas; qualificado com quem decide na conversa e o momento de agora
 * ou dos próximos 3 meses; nutrição no resto. Sem a equipe, o decisor ou o momento, ainda não dá para classificar.
 */
export function classificar(equipe: string, t: Pick<Triagem, 'decisor' | 'momento'>): Resultado | null {
  if (equipe === 'Só eu' || equipe === '2 a 5') return 'fora-do-perfil';
  if (!equipe || !t.decisor || !t.momento) return null;
  const decide = t.decisor === 'eu' || t.decisor === 'socio';
  const momento = t.momento === 'agora' || t.momento === '3-meses';
  return decide && momento ? 'qualificado' : 'nutricao';
}

/** A triagem tem alguma resposta? */
export const temTriagem = (t?: Triagem) => !!t && Object.entries(t).some(([k, v]) => k !== 'resultado' && v);
