import type { TomDoSelo } from '@heptacore/componentes';
import type { Pessoa } from './tipos';

// O painel do comercial (fluxo 2, 2-especificacao/flows/02-inicio.md), com os números fictícios do protótipo
// (02-inicio/inicio.html, lista "Dados fictícios" do marca/briefing.md). As métricas vêm do
// comercial:vendas/processo-de-vendas.md (partes 1, 5.1, 10 e 11.2). Na stack, isto vira a resposta da API do painel.

export type Numero = {
  rotulo: string;
  valor: string;
  /** A unidade pequena depois do valor ("min", "mil"). */
  unidade?: string;
  vazio: string;
  variacao: string;
  /** Para onde a variação aponta na tela: o tempo de resposta melhora quando desce. */
  sentido: 'sobe' | 'desce';
  comparacao: string;
  /** Os pontos da linha de tendência, de 0 a 120 na largura e de 0 a 32 na altura. */
  tendencia: string;
};

export const PERIODO = 'Últimos 30 dias · 06/11 a 05/12';

export const NUMEROS: Numero[] = [
  { rotulo: 'Leads novos', valor: '48', vazio: '0', variacao: '+33%', sentido: 'sobe', comparacao: 'eram 36', tendencia: '0.0,30.0 13.3,23.5 26.7,26.8 40.0,20.2 53.3,23.5 66.7,13.8 80.0,17.0 93.3,10.5 106.7,13.8 120.0,4.0' },
  { rotulo: 'Tempo de resposta', valor: '7', unidade: 'min', vazio: '—', variacao: '3 min mais rápido', sentido: 'desce', comparacao: 'meta: 5 min', tendencia: '0.0,4.0 13.3,11.4 26.7,7.7 40.0,18.9 53.3,15.1 66.7,22.6 80.0,22.6 93.3,26.3 106.7,26.3 120.0,30.0' },
  { rotulo: 'Diagnósticos feitos', valor: '11', vazio: '0', variacao: '+3', sentido: 'sobe', comparacao: '79% compareceram', tendencia: '0.0,30.0 13.3,30.0 26.7,21.3 40.0,30.0 53.3,21.3 66.7,12.7 80.0,21.3 93.3,12.7 106.7,12.7 120.0,4.0' },
  { rotulo: 'Receita fechada', valor: 'R$ 42,6', unidade: 'mil', vazio: 'R$ 0', variacao: '+1 contrato', sentido: 'sobe', comparacao: '3 no período', tendencia: '0.0,30.0 13.3,30.0 26.7,24.0 40.0,24.0 53.3,24.0 66.7,15.1 80.0,15.1 93.3,15.1 106.7,4.0 120.0,4.0' },
];

export const GARGALO = {
  titulo: 'O agendamento da prospecção está em 2,2%, abaixo do mínimo de 5%',
  texto:
    'É o número mais longe da faixa, e por isso vem antes dos outros. Confira 20 empresas da lista contra o perfil, reescreva a primeira mensagem do nicho e teste outro setor. Em 6%, as mesmas 180 abordagens marcam 7 conversas a mais por mês.',
};

export type Metrica = { nome: string; conta: string; agora: string; base: string; minimo: string; alvo: string; situacao: string; tom: TomDoSelo };

export const PLACAR: Metrica[] = [
  { nome: 'Tempo do primeiro contato', conta: 'Do formulário ao primeiro WhatsApp', agora: '7 min', base: 'média do período', minimo: '1 h', alvo: '5 min', situacao: 'Entre o mínimo e o alvo', tom: 'meio' },
  { nome: 'Agendamento do inbound', conta: 'Diagnósticos marcados ÷ leads do formulário', agora: '24%', base: '10 de 42 leads', minimo: '12%', alvo: '20%', situacao: 'No alvo', tom: 'ganho' },
  { nome: 'Agendamento da prospecção', conta: 'Conversas marcadas ÷ abordagens', agora: '2,2%', base: '4 de 180 abordagens', minimo: '5%', alvo: '10%', situacao: 'Abaixo do mínimo', tom: 'alerta' },
  { nome: 'Comparecimento', conta: 'Diagnósticos feitos ÷ marcados', agora: '79%', base: '11 de 14', minimo: '70%', alvo: '80%', situacao: 'Entre o mínimo e o alvo', tom: 'meio' },
  { nome: 'Conversão', conta: 'Contratos ÷ diagnósticos feitos', agora: '27%', base: '3 de 11', minimo: '20%', alvo: '30%', situacao: 'Entre o mínimo e o alvo', tom: 'meio' },
  { nome: 'Receita por diagnóstico feito', conta: 'Receita fechada ÷ diagnósticos feitos', agora: 'R$ 3,9 mil', base: 'R$ 42,6 mil ÷ 11', minimo: '—', alvo: '—', situacao: 'Sem faixa ainda', tom: 'neutro' },
];

export const FUNIL = {
  resumo: '6,25% dos leads viraram contrato',
  etapas: [
    { nome: 'Em conversa', valor: 48, parte: 100.0 },
    { nome: 'Qualificados', valor: 22, parte: 45.8, conversao: '46% dos leads em conversa' },
    { nome: 'Diagnóstico marcado', valor: 14, parte: 29.2, conversao: '64% dos qualificados' },
    { nome: 'Diagnóstico feito', valor: 11, parte: 22.9, conversao: '79% compareceram' },
    { nome: 'Proposta apresentada', valor: 6, parte: 12.5, conversao: '55% dos diagnósticos' },
    { nome: 'Ganhos', valor: 3, parte: 6.2, conversao: '50% das propostas' },
  ],
};

export const ORIGENS = {
  total: '48 leads',
  itens: [
    { nome: 'Google', valor: 15, parte: '31%', barra: 100.0 },
    { nome: 'ChatGPT e outras IAs', valor: 9, parte: '19%', barra: 60.0 },
    { nome: 'Indicação', valor: 8, parte: '17%', barra: 53.3 },
    { nome: 'Instagram', valor: 7, parte: '15%', barra: 46.7 },
    { nome: 'BDR (prospecção)', valor: 5, parte: '10%', barra: 33.3 },
    { nome: 'Rede de contatos', valor: 2, parte: '4%', barra: 13.3 },
    { nome: 'LinkedIn', valor: 2, parte: '4%', barra: 13.3 },
  ],
};

export type LeadDoPainel = {
  empresa: string;
  contato: string;
  setor: string;
  equipe: string;
  origem: string;
  etapa: string;
  tom: TomDoSelo;
  dono: Pessoa;
  entrou: string;
  resposta: string;
  /** Sem resposta: o tempo de espera aparece em vermelho, no lugar do tempo de resposta. */
  esperando?: string;
  /** Os filtros em que a linha aparece, além de "todos". */
  grupos: string[];
};

const VICTOR: Pessoa = { ini: 'VM', nome: 'Victor' };
const GABRIEL: Pessoa = { ini: 'GA', nome: 'Gabriel' };

export const LEADS_DO_PAINEL: LeadDoPainel[] = [
  { empresa: 'Transportes Rota Sul', contato: 'Marcos Albuquerque, sócio', setor: 'Transportadora', equipe: '21 a 50', origem: 'Google', etapa: 'Sem resposta', tom: 'alerta', dono: VICTOR, entrou: 'há 12 min', resposta: '', esperando: 'Esperando há 12 min', grupos: ['sem-resposta'] },
  { empresa: 'Clínica Vitta Odonto', contato: 'Renata Moura, sócia', setor: 'Clínica', equipe: '6 a 20', origem: 'ChatGPT', etapa: 'Em conversa', tom: 'inicio', dono: VICTOR, entrou: 'há 1 h', resposta: '3 min', grupos: ['conversa'] },
  { empresa: 'Contábil Prisma', contato: 'Eduardo Lins, sócio', setor: 'Contabilidade', equipe: '6 a 20', origem: 'Indicação', etapa: 'Qualificado', tom: 'meio', dono: VICTOR, entrou: 'há 3 h', resposta: '4 min', grupos: ['andamento'] },
  { empresa: 'Distribuidora Bom Grão', contato: 'Patrícia Nunes, diretora', setor: 'Distribuidora', equipe: '21 a 50', origem: 'BDR', etapa: 'Diagnóstico marcado', tom: 'meio', dono: GABRIEL, entrou: 'ontem', resposta: '6 min', grupos: ['andamento'] },
  { empresa: 'Ótica Visão Clara', contato: 'Felipe Rocha, dono', setor: 'Loja', equipe: '6 a 20', origem: 'Instagram', etapa: 'Em conversa', tom: 'inicio', dono: VICTOR, entrou: 'ontem', resposta: '9 min', grupos: ['conversa'] },
  { empresa: 'Ferraz & Lemos Advocacia', contato: 'Juliana Ferraz, sócia', setor: 'Advocacia', equipe: '6 a 20', origem: 'Google', etapa: 'Proposta apresentada', tom: 'fim', dono: GABRIEL, entrou: 'há 2 dias', resposta: '5 min', grupos: ['andamento'] },
  { empresa: 'Instituto Movimento', contato: 'Carla Dias, sócia', setor: 'Clínica', equipe: '6 a 20', origem: 'LinkedIn', etapa: 'Nutrição', tom: 'neutro', dono: VICTOR, entrou: 'há 3 dias', resposta: '11 min', grupos: ['nutricao'] },
  { empresa: 'Engenharia Alvo', contato: 'Ricardo Tavares, sócio', setor: 'Engenharia', equipe: '21 a 50', origem: 'Indicação', etapa: 'Ganho', tom: 'ganho', dono: GABRIEL, entrou: 'há 5 dias', resposta: '2 min', grupos: ['ganho'] },
];
