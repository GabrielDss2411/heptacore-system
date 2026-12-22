import type { Ticket } from './tipos';

// Os tickets do suporte do protótipo (fluxo 15). Fictícios; na stack, vêm da API do suporte, com o código de uma
// sequência no banco (RT-15.01) e as fotos no armazenamento (RT-15.02).

export const TICKETS: Ticket[] = [
  {
    codigo: 'TK-0006', projeto: 'renova-lembretes', cliente: 'renova', urgencia: 'urgente', motivo: 'erro', area: 'Lembretes', areaNova: false,
    descricao: 'Os lembretes de amanhã não saíram para os pacientes da tarde. A recepção percebeu porque três pacientes ligaram perguntando se a consulta estava confirmada.',
    fotos: [{ nome: 'lembretes-de-amanha.png', tamanho: 412 * 1024, url: '' }], situacao: 'aberto', abertoEm: '2026-12-05T08:12', quem: 'Paula Siqueira',
    historico: [{ quando: '05/12, 08:12', texto: 'Ticket aberto por Paula Siqueira, com a urgência Urgente' }],
  },
  {
    codigo: 'TK-0005', projeto: 'alvo-orcamento', cliente: 'alvo', urgencia: 'media', motivo: 'ajuste', area: 'Orçamentos', areaNova: false,
    descricao: 'No orçamento, queremos que o BDI apareça separado do custo direto, como no modelo que mandamos no diagnóstico.',
    fotos: [], situacao: 'aberto', abertoEm: '2026-12-04T16:30', quem: 'Ricardo Tavares',
    historico: [{ quando: '04/12, 16:30', texto: 'Ticket aberto por Ricardo Tavares, com a urgência Média' }],
  },
  {
    codigo: 'TK-0004', projeto: 'renova-painel', cliente: 'renova', urgencia: 'baixa', motivo: 'duvida', area: 'Relatórios', areaNova: false,
    descricao: 'O relatório das faltas vai mostrar o mês inteiro ou só a semana? A diretoria quer comparar com o mês passado.',
    fotos: [], situacao: 'aberto', abertoEm: '2026-12-03T11:05', quem: 'Paula Siqueira',
    historico: [{ quando: '03/12, 11:05', texto: 'Ticket aberto por Paula Siqueira, com a urgência Baixa' }],
  },
  {
    codigo: 'TK-0003', projeto: 'pilar-site', cliente: 'pilar', urgencia: 'alta', motivo: 'ajuste', area: 'Portfólio', areaNova: false,
    descricao: 'As fotos da obra do Residencial Ipê estão cortando o prédio em cima. Precisamos que a foto apareça inteira no celular.',
    fotos: [{ nome: 'portfolio-celular.jpg', tamanho: 1.4 * 1024 * 1024, url: '' }, { nome: 'residencial-ipe.jpg', tamanho: 2.1 * 1024 * 1024, url: '' }],
    situacao: 'andamento', abertoEm: '2026-12-02T09:40', quem: 'Marcelo Antunes',
    historico: [{ quando: '02/12, 14:00', texto: 'Foi para Em andamento · Victor' }, { quando: '02/12, 09:40', texto: 'Ticket aberto por Marcelo Antunes, com a urgência Alta' }],
  },
  {
    codigo: 'TK-0002', projeto: 'pilar-orcamento', cliente: 'pilar', urgencia: 'baixa', motivo: 'funcionalidade', area: 'Medições da obra', areaNova: true,
    descricao: 'Queremos registrar as medições de cada etapa da obra e gerar o boletim para o cliente aprovar, ligado ao orçamento que já está no sistema.',
    fotos: [], situacao: 'andamento', abertoEm: '2026-11-25T10:20', quem: 'Marcelo Antunes',
    historico: [{ quando: '26/11, 09:00', texto: 'Foi para Em andamento · Gabriel' }, { quando: '25/11, 10:20', texto: 'Ticket aberto por Marcelo Antunes, com a urgência Baixa' }],
  },
  {
    codigo: 'TK-0001', projeto: 'nogueira-funil', cliente: 'nogueira', urgencia: 'media', motivo: 'ajuste', area: 'Funil', areaNova: false,
    descricao: 'Trocar o nome da etapa "Proposta enviada" para "Proposta em análise", que é como a equipe fala.',
    fotos: [], situacao: 'concluido', abertoEm: '2026-11-18T15:10', quem: 'Sandra Nogueira',
    historico: [{ quando: '19/11, 10:30', texto: 'Foi para Concluído · Victor' }, { quando: '18/11, 15:10', texto: 'Ticket aberto por Sandra Nogueira, com a urgência Média' }],
  },
];
