import type { Material } from './tipos';

// O que cada projeto de cliente tem além da etapa (fluxo 13): as áreas do sistema construído (RN-13.05), que o cliente
// escolhe no ticket, e os materiais de treinamento (RN-13.06), que o cliente vê no portal. Fictícios, para o protótipo.

export const AREAS: Record<string, string[]> = {
  'alvo-orcamento': ['Orçamentos', 'Obras', 'Fornecedores', 'Relatórios'],
  'sorriso-agenda': ['Agenda', 'Confirmação pelo WhatsApp', 'Pacientes'],
  'vale-rastreio': ['Entregas', 'Motoristas', 'Mapa'],
  'pilar-site': ['Página inicial', 'Portfólio', 'Contato'],
  'renova-painel': ['Painel', 'Relatórios', 'Pacientes'],
  'pilar-orcamento': ['Orçamentos', 'Clientes', 'Modelos de proposta'],
  'renova-lembretes': ['Lembretes', 'Mensagens', 'Agenda'],
  'nogueira-funil': ['Funil', 'Contatos', 'Propostas', 'Relatórios'],
};

export const TREINAMENTOS: Record<string, Material[]> = {
  'pilar-orcamento': [
    { id: 'pilar-1', titulo: 'Como montar um orçamento em 1 dia', tipo: 'video', duracao: '8 min', data: '2026-09-28', link: 'https://www.youtube.com/watch?v=heptacore-pilar-1' },
    { id: 'pilar-2', titulo: 'Os modelos de proposta', tipo: 'video', duracao: '5 min', data: '2026-09-28', link: 'https://www.youtube.com/watch?v=heptacore-pilar-2' },
    { id: 'pilar-3', titulo: 'Manual do sistema de orçamento', tipo: 'manual', duracao: '14 páginas', data: '2026-10-02', link: 'https://heptacore.com.br/manuais/pilar-orcamento.pdf' },
  ],
  'renova-lembretes': [
    { id: 'renova-1', titulo: 'Os lembretes das consultas no dia a dia', tipo: 'video', duracao: '6 min', data: '2026-11-04', link: 'https://www.youtube.com/watch?v=heptacore-renova-1' },
    { id: 'renova-2', titulo: 'O que fazer quando o paciente responde', tipo: 'documento', duracao: '3 páginas', data: '2026-11-06', link: 'https://heptacore.com.br/manuais/renova-respostas.pdf' },
  ],
  'nogueira-funil': [
    { id: 'nogueira-1', titulo: 'O funil de vendas da Nogueira', tipo: 'video', duracao: '12 min', data: '2026-08-10', link: 'https://www.youtube.com/watch?v=heptacore-nogueira-1' },
    { id: 'nogueira-2', titulo: 'Manual do CRM', tipo: 'manual', duracao: '20 páginas', data: '2026-08-12', link: 'https://heptacore.com.br/manuais/nogueira-crm.pdf' },
  ],
  'pilar-site': [
    { id: 'pilar-site-1', titulo: 'Como pôr uma obra nova no portfólio', tipo: 'video', duracao: '4 min', data: '2026-12-03', link: 'https://www.youtube.com/watch?v=heptacore-pilar-site-1' },
  ],
};
