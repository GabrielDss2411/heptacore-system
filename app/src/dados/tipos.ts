// Os tipos dos dados do sistema. Hoje os dados vêm do protótipo (src/dados/*.ts, gerados de 4-prototipo/sistema/dados/
// pelo `npm run dados`); quando o backend chegar, a API devolve estes mesmos tipos e as telas não mudam.

/** Uma pessoa da equipe da HeptaCore, com as iniciais do avatar. */
export type Pessoa = { ini: string; nome: string };

/** Um registro do histórico: quando aconteceu e o que aconteceu. */
export type Registro = { quando: string; texto: string };

/** As etapas do funil, na ordem (2-especificacao/flows/03-funil.md). */
export type Etapa = 'frio' | 'conversa' | 'qualificado' | 'marcado' | 'feito' | 'proposta' | 'ganho';

/** As respostas do quiz de triagem do site (site:site/agendar.html), com os mesmos valores (src/leads/triagem.ts). */
export type Triagem = {
  /** A porta: "dor" ou "demanda". */
  entrada?: string;
  /** A maior dor de hoje (sobrecarga, whatsapp, informacao, processo, dinheiro, agenda, orcamento ou outra). */
  dor?: string;
  /** Como a dor aparece no dia a dia, com as palavras do lead. */
  conte?: string;
  /** Quem decide: eu, socio ou outra. */
  decisor?: string;
  /** Quando quer resolver: agora, 3-meses ou pesquisando. */
  momento?: string;
  /** O que já tentou e não funcionou. */
  tentou?: string;
  /** A ideia de investimento: tem-ideia ou descobrir. */
  investimento?: string;
  /** A classificação do quiz: qualificado, nutricao ou fora-do-perfil. */
  resultado?: string;
};

/** Um lead, do primeiro contato ao contrato (fluxos 3 a 6). */
export type Lead = {
  id: string;
  empresa: string;
  contato: string;
  cargo: string;
  setor: string;
  equipe: string;
  cidade: string;
  origem: string;
  /** O contato direto, quando o lead foi cadastrado à mão (fluxo 10) ou chegou pelo quiz do site. */
  whatsapp?: string;
  email?: string;
  /** As respostas do quiz de triagem: do site, ou preenchidas no cadastro à mão (fluxo 10). */
  triagem?: Triagem;
  etapa: Etapa;
  tempo: string;
  dono: Pessoa;
  historico: Registro[];
  entrou: string;
  entrouEm: string;
  ultima: string;
  ultimaEm: string;
  /** Há quanto tempo o lead espera uma resposta ("12 min"): aparece em vermelho. */
  semResposta?: string;
  /** O diagnóstico marcado: o dia (AAAA-MM-DD), a hora (HH:MM) e quem conduz. */
  diagnostico?: { data: string; hora: string; closer: string };
  /** A nota de passagem do SDR para o closer (RN-3.03). */
  nota?: { quem: string; problema: string; usa: string; momento: string; perguntou: string };
  faltas?: number;
  remarcar?: boolean;
  prazo?: string;
  valor?: number;
  proposta?: { data: string; opcao: string };
  assinado?: string;
  /** Marcado como perdido (RN-3.04): a etapa em que estava, o motivo e quando volta a ser contatado. */
  perdido?: { etapa: string; motivo: string; data: string; volta: string; obs: string };
};

/** Os quatro sinais da saúde do cliente (playbook, parte 7). */
export type Sinal = 'verde' | 'amarelo' | 'vermelho';

export type Cliente = {
  id: string;
  empresa: string;
  contato: string;
  cargo: string;
  setor: string;
  cidade: string;
  origem: string;
  desde: string;
  valor: number;
  fase: 'inicio' | 'ativo' | 'expansao';
  marcos: number;
  saude: { uso: Sinal; resultado: Sinal; resposta: Sinal; relacao: Sinal };
  proximo: { data: string; texto: string };
  historico: Registro[];
  lead: string | null;
  primeiroGanho: string | null;
  cs: Pessoa;
};

export type Projeto = {
  id: string;
  nome: string;
  cliente: string;
  tipo: string;
  /** A peça do Método Hepta em que o projeto está, de 1 a 6. */
  fase: number;
  comecou: string;
  prazo: string;
  resp: Pessoa;
  historico: Registro[];
  espera: string | null;
  noAr: string | null;
  /** O projeto interno da HeptaCore, sem cliente (Operações › Projetos, fluxo 12). */
  interno?: boolean;
};

export type Parcela = { nome: string; quando: string; valor: number; vence: string | null; paga: string | null };

export type Contrato = {
  id: string;
  numero: string;
  empresa: string;
  contato: string;
  projeto: string;
  tipo: string;
  opcao: string;
  valor: number;
  estado: 'assinatura' | 'vigente' | 'quitado';
  aceite: string;
  enviado: string;
  assinado: string | null;
  parcelas: Parcela[];
  historico: Registro[];
  cliente: string | null;
  lead: string | null;
  resp: Pessoa;
};

export type Documento = { nome: string; tipo: string; etapa: string; data: string; quem: string; abrir?: string; pdf?: string };
export type EmailEnviado = { codigo: string; assunto: string; data: string; hora: string; quem: string; aberto: number; arquivo: string };
export type MensagemEnviada = { codigo: string; nome: string; data: string; hora: string; quem: string; texto: string };

/** O relacionamento de um cliente: o contato, os documentos, os e-mails e as mensagens. */
export type Relacionamento = {
  email: string;
  telefone: string;
  equipe: string;
  documentos: Documento[];
  emails: EmailEnviado[];
  mensagens: MensagemEnviada[];
};

/** Uma mensagem pronta do WhatsApp (comercial:vendas/whatsapp/mensagens.md). */
export type MensagemPronta = { nome: string; quando: string; texto: string };

// ---------- os fluxos 12 a 15: os acessos, o portal do cliente e o suporte ----------

/** O nível do acesso (RN-12.01): a equipe é o administrador; o cliente vê só o portal da empresa dele. */
export type Papel = 'admin' | 'cliente';

/** Um material de treinamento de um projeto (RN-13.06). */
export type Material = { id: string; titulo: string; tipo: 'video' | 'manual' | 'documento'; duracao: string; data: string; link: string };

export type Urgencia = 'baixa' | 'media' | 'alta' | 'urgente';
export type Motivo = 'erro' | 'ajuste' | 'funcionalidade' | 'duvida';
export type SituacaoDoTicket = 'aberto' | 'andamento' | 'concluido';
export type FotoDoTicket = { nome: string; tamanho: number; url: string };

/** Um ticket do suporte (fluxo 15). */
export type Ticket = {
  codigo: string;
  projeto: string;
  cliente: string;
  urgencia: Urgencia;
  motivo: Motivo;
  /** Uma das áreas do projeto, ou o nome da área que ainda não existe (com `areaNova`). */
  area: string;
  areaNova: boolean;
  descricao: string;
  fotos: FotoDoTicket[];
  situacao: SituacaoDoTicket;
  /** "2026-12-05T09:40". */
  abertoEm: string;
  quem: string;
  historico: Registro[];
};
