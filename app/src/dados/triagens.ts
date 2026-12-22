import type { Triagem } from './tipos';

// As respostas do quiz de triagem dos leads que chegaram pelo site (fictícias, como os leads do protótipo; lista "Dados
// fictícios" do marca/briefing.md). Ficam fora do leads.ts, que é gerado do protótipo pelo `npm run dados`, e entram no lead
// pelo id, no ProvedorDosLeads. Na stack, vêm da API junto com o lead.
export const TRIAGENS: Record<string, Triagem> = {
  'rota-sul': {
    entrada: 'dor', dor: 'informacao', decisor: 'socio', momento: 'agora', investimento: 'descobrir', resultado: 'qualificado',
    conte: 'O cliente liga para saber onde está a entrega, e a informação está em três planilhas e no WhatsApp dos motoristas.',
    tentou: 'Um sistema de rastreio pronto, mas a equipe voltou para a planilha.',
  },
  vitta: {
    entrada: 'dor', dor: 'agenda', decisor: 'eu', momento: '3-meses', investimento: 'tem-ideia', resultado: 'qualificado',
    conte: 'A recepção confirma consulta um paciente por vez, e mesmo assim faltam uns quatro por semana.',
    tentou: '',
  },
  'visao-clara': {
    entrada: 'demanda', dor: 'orcamento', decisor: 'outra', momento: 'pesquisando', investimento: 'descobrir', resultado: 'nutricao',
    conte: 'Quero um sistema para mandar o orçamento das lentes e saber quem não respondeu.',
    tentou: 'Mandar o orçamento em PDF pelo WhatsApp.',
  },
};
