// Gerado de 4-prototipo/sistema/dados/relacionamento.js pelo `npm run dados` (app/ferramentas/dados.mjs): não edite à mão.
// Todos são fictícios (lista "Dados fictícios" do marca/briefing.md). Na stack, isto vira a API.
import type { MensagemPronta, Relacionamento } from './tipos';

export const RELACIONAMENTO: Record<string, Relacionamento> = {
 "alvo": {
  "email": "ricardo@engenhariaalvo.com.br",
  "telefone": "(27) 99812-4410",
  "equipe": "21 a 50 pessoas",
  "documentos": [
   {
    "nome": "Contrato nº 2026-006",
    "tipo": "Contrato",
    "etapa": "Contrato",
    "data": "2026-11-30",
    "quem": "Gabriel",
    "abrir": "../../../../../comercial/vendas/contrato/modelo-de-contrato.html",
    "pdf": "../../../../../comercial/vendas/contrato/modelo-de-contrato.pdf"
   },
   {
    "nome": "Apresentação da proposta",
    "tipo": "Proposta",
    "etapa": "Proposta",
    "data": "2026-11-26",
    "quem": "Gabriel",
    "abrir": "../../../../../comercial/vendas/apresentacao/index.html?cliente=engenharia-alvo",
    "pdf": "../../../../../comercial/vendas/apresentacao/pdf/proposta-engenharia-alvo.pdf"
   },
   {
    "nome": "Plano do diagnóstico",
    "tipo": "Plano",
    "etapa": "Diagnóstico",
    "data": "2026-11-25",
    "quem": "Gabriel",
    "abrir": "../../../../../comercial/emails/html/13-plano-do-diagnostico.html"
   },
   {
    "nome": "Planilha de orçamento das obras.xlsx",
    "tipo": "Anexo",
    "etapa": "Diagnóstico",
    "data": "2026-11-24",
    "quem": "Ricardo, pelo WhatsApp"
   }
  ],
  "emails": [
   {
    "codigo": "E17",
    "assunto": "Bem-vindos à HeptaCore, Engenharia Alvo",
    "data": "2026-11-30",
    "hora": "16:05",
    "quem": "Gabriel",
    "aberto": 2,
    "arquivo": "../../../../../comercial/emails/html/17-boas-vindas.html"
   },
   {
    "codigo": "E14",
    "assunto": "A proposta da Engenharia Alvo",
    "data": "2026-11-26",
    "hora": "11:40",
    "quem": "Gabriel",
    "aberto": 4,
    "arquivo": "../../../../../comercial/emails/html/14-proposta.html"
   },
   {
    "codigo": "E13",
    "assunto": "O plano da Engenharia Alvo está pronto",
    "data": "2026-11-25",
    "hora": "17:10",
    "quem": "Gabriel",
    "aberto": 3,
    "arquivo": "../../../../../comercial/emails/html/13-plano-do-diagnostico.html"
   },
   {
    "codigo": "E12",
    "assunto": "O que eu anotei na nossa conversa, Ricardo",
    "data": "2026-11-24",
    "hora": "17:42",
    "quem": "Gabriel",
    "aberto": 1,
    "arquivo": "../../../../../comercial/emails/html/12-resumo-do-diagnostico.html"
   }
  ],
  "mensagens": [
   {
    "codigo": "W20",
    "nome": "Abertura do grupo do projeto",
    "data": "2026-11-30",
    "hora": "16:20",
    "quem": "Gabriel",
    "texto": "Oi, pessoal. Este é o grupo do projeto da Engenharia Alvo com a HeptaCore. Por aqui, a gente manda o resumo da semana, as entregas e o que precisa de vocês.\n\nA reunião de início é segunda, 08/12, às 10h. Qualquer dúvida, é só chamar."
   },
   {
    "codigo": "W14",
    "nome": "Plano pronto · confirmar a apresentação",
    "data": "2026-11-25",
    "hora": "17:15",
    "quem": "Gabriel",
    "texto": "Ricardo, o plano da Engenharia Alvo está pronto e foi para o seu e-mail. Amanhã, às 11h, a gente passa por ele junto. A Juliana, da operação, confirmou?"
   },
   {
    "codigo": "W13",
    "nome": "Resumo do diagnóstico",
    "data": "2026-11-24",
    "hora": "17:45",
    "quem": "Gabriel",
    "texto": "Ricardo, obrigado pela conversa de hoje. O que eu anotei: o orçamento só sai quando você senta com a planilha, a proposta chega depois da do concorrente e ninguém sabe em que pé está cada obra na segunda.\n\nAté amanhã eu te mando o plano por escrito, e a gente apresenta na quarta, com a Juliana. Combinado?"
   }
  ]
 },
 "sorriso-pleno": {
  "email": "aline@sorrisopleno.com.br",
  "telefone": "(98) 98144-2037",
  "equipe": "6 a 20 pessoas",
  "documentos": [
   {
    "nome": "Contrato nº 2026-005",
    "tipo": "Contrato",
    "etapa": "Contrato",
    "data": "2026-11-21",
    "quem": "Gabriel",
    "abrir": "../../../../../comercial/vendas/contrato/modelo-de-contrato.html",
    "pdf": "../../../../../comercial/vendas/contrato/modelo-de-contrato.pdf"
   },
   {
    "nome": "Plano do diagnóstico",
    "tipo": "Plano",
    "etapa": "Diagnóstico",
    "data": "2026-11-15",
    "quem": "Gabriel",
    "abrir": "../../../../../comercial/emails/html/13-plano-do-diagnostico.html"
   },
   {
    "nome": "Apresentação da HeptaCore",
    "tipo": "Pitch",
    "etapa": "Lead",
    "data": "2026-11-11",
    "quem": "Victor",
    "abrir": "../../../../../comercial/vendas/apresentacao/index.html?versao=empresa",
    "pdf": "../../../../../comercial/vendas/apresentacao/pdf/heptacore-apresentacao.pdf"
   }
  ],
  "emails": [
   {
    "codigo": "E17",
    "assunto": "Bem-vindos à HeptaCore, Clínica Sorriso Pleno",
    "data": "2026-11-21",
    "hora": "15:30",
    "quem": "Gabriel",
    "aberto": 1,
    "arquivo": "../../../../../comercial/emails/html/17-boas-vindas.html"
   },
   {
    "codigo": "E14",
    "assunto": "A proposta da Clínica Sorriso Pleno",
    "data": "2026-11-18",
    "hora": "10:15",
    "quem": "Gabriel",
    "aberto": 3,
    "arquivo": "../../../../../comercial/emails/html/14-proposta.html"
   },
   {
    "codigo": "E09",
    "assunto": "Diagnóstico confirmado: 13/11, às 15h",
    "data": "2026-11-11",
    "hora": "09:20",
    "quem": "Victor",
    "aberto": 1,
    "arquivo": "../../../../../comercial/emails/html/09-diagnostico-confirmado.html"
   }
  ],
  "mensagens": [
   {
    "codigo": "W21",
    "nome": "Check-in da semana",
    "data": "2026-12-01",
    "hora": "09:00",
    "quem": "Gabriel",
    "texto": "Bom dia, Aline. O resumo da semana: as mensagens de confirmação estão prontas para o teste. Na próxima semana: o teste com dez pacientes. De vocês, a gente precisa da lista de espera atualizada até quarta."
   },
   {
    "codigo": "W20",
    "nome": "Abertura do grupo do projeto",
    "data": "2026-11-21",
    "hora": "15:45",
    "quem": "Gabriel",
    "texto": "Oi, pessoal. Este é o grupo do projeto da Clínica Sorriso Pleno com a HeptaCore. Por aqui, a gente manda o resumo da semana, as entregas e o que precisa de vocês.\n\nA reunião de início é terça, 25/11, às 9h. Qualquer dúvida, é só chamar."
   }
  ]
 },
 "vale-norte": {
  "email": "fabio@valenorte.com.br",
  "telefone": "(92) 99230-7781",
  "equipe": "21 a 50 pessoas",
  "documentos": [
   {
    "nome": "Contrato nº 2026-004",
    "tipo": "Contrato",
    "etapa": "Contrato",
    "data": "2026-11-14",
    "quem": "Gabriel",
    "abrir": "../../../../../comercial/vendas/contrato/modelo-de-contrato.html",
    "pdf": "../../../../../comercial/vendas/contrato/modelo-de-contrato.pdf"
   }
  ],
  "emails": [],
  "mensagens": []
 },
 "pilar": {
  "email": "marcelo@construtorapilar.com.br",
  "telefone": "(31) 98877-1290",
  "equipe": "21 a 50 pessoas",
  "documentos": [
   {
    "nome": "Contrato nº 2026-002",
    "tipo": "Contrato",
    "etapa": "Contrato",
    "data": "2026-09-02",
    "quem": "Gabriel",
    "abrir": "../../../../../comercial/vendas/contrato/modelo-de-contrato.html",
    "pdf": "../../../../../comercial/vendas/contrato/modelo-de-contrato.pdf"
   }
  ],
  "emails": [],
  "mensagens": []
 },
 "renova": {
  "email": "paula@clinicarenova.com.br",
  "telefone": "(85) 99671-3348",
  "equipe": "6 a 20 pessoas",
  "documentos": [
   {
    "nome": "Contrato nº 2026-003",
    "tipo": "Contrato",
    "etapa": "Contrato",
    "data": "2026-10-10",
    "quem": "Gabriel",
    "abrir": "../../../../../comercial/vendas/contrato/modelo-de-contrato.html",
    "pdf": "../../../../../comercial/vendas/contrato/modelo-de-contrato.pdf"
   }
  ],
  "emails": [
   {
    "codigo": "E19",
    "assunto": "O mês de novembro na Clínica Renova",
    "data": "2026-12-01",
    "hora": "08:30",
    "quem": "Gabriel",
    "aberto": 0,
    "arquivo": "../../../../../comercial/emails/html/19-acompanhamento.html"
   },
   {
    "codigo": "E18",
    "assunto": "Os lembretes das consultas estão no ar",
    "data": "2026-11-07",
    "hora": "14:00",
    "quem": "Gabriel",
    "aberto": 2,
    "arquivo": "../../../../../comercial/emails/html/18-entrega.html"
   }
  ],
  "mensagens": [
   {
    "codigo": "W24",
    "nome": "Primeiro resultado",
    "data": "2026-11-21",
    "hora": "11:10",
    "quem": "Gabriel",
    "texto": "Paula, uma notícia boa: os lembretes das consultas saem sozinhos pelo WhatsApp desde que a automação entrou no ar. Valeu demais a parceria da equipe."
   }
  ]
 },
 "nogueira": {
  "email": "sandra@nogueiracontabil.com.br",
  "telefone": "(41) 99104-5562",
  "equipe": "6 a 20 pessoas",
  "documentos": [
   {
    "nome": "Contrato nº 2026-001",
    "tipo": "Contrato",
    "etapa": "Contrato",
    "data": "2026-07-15",
    "quem": "Gabriel",
    "abrir": "../../../../../comercial/vendas/contrato/modelo-de-contrato.html",
    "pdf": "../../../../../comercial/vendas/contrato/modelo-de-contrato.pdf"
   }
  ],
  "emails": [],
  "mensagens": []
 }
};

export const MENSAGENS_PRONTAS: Record<string, MensagemPronta> = {
 "W21": {
  "nome": "Check-in da semana",
  "quando": "Toda semana, no mesmo dia, durante a construção",
  "texto": "Bom dia, {{nome}}. O resumo da semana: [o que foi feito]. Na próxima semana: [o que vem]. De vocês, a gente precisa de [a pendência] até [o dia]."
 },
 "W22": {
  "nome": "Pendência do cliente",
  "quando": "Quando uma pendência do cliente atrasa a próxima entrega",
  "texto": "{{nome}}, para a gente manter a entrega de {{entrega}}, precisamos de [a pendência]. Consegue me mandar até [o dia]? Se ficar difícil, me fala que a gente ajusta o cronograma junto."
 },
 "W25": {
  "nome": "Sinal amarelo · o cliente sumiu",
  "quando": "Quando a saúde pede uma ligação: marque a ligação por aqui",
  "texto": "Oi, {{nome}}, tudo bem por aí? Notei que {{sinal}}. Pode ser só a correria, mas queria entender se tem alguma coisa atrapalhando o uso. Te ligo amanhã, às [a hora], por 10 minutos, pode ser?"
 },
 "W24": {
  "nome": "Primeiro resultado",
  "quando": "Quando o primeiro número melhora, de preferência até o dia 30",
  "texto": "{{nome}}, uma notícia boa: {{resultado}} desde que [a entrega] entrou no ar. Valeu demais a parceria da equipe."
 },
 "W26": {
  "nome": "Pedido de indicação",
  "quando": "Logo depois de um resultado, nunca antes",
  "texto": "{{nome}}, que bom que {{resultado}}. Você conhece outro dono de {{setor}} que passa pelo que vocês passavam? Se quiser, me passa o contato, e eu falo que foi você que indicou."
 }
};
