// Gerado de 4-prototipo/sistema/dados/clientes.js pelo `npm run dados` (app/ferramentas/dados.mjs): não edite à mão.
// Todos são fictícios (lista "Dados fictícios" do marca/briefing.md). Na stack, isto vira a API.
import type { Cliente, Contrato, Projeto } from './tipos';

export const CLIENTES: Cliente[] = [
 {
  "id": "alvo",
  "empresa": "Engenharia Alvo",
  "contato": "Ricardo Tavares",
  "cargo": "sócio",
  "setor": "Engenharia",
  "cidade": "Vitória, ES",
  "origem": "Indicação",
  "desde": "2026-11-30",
  "valor": 18200,
  "fase": "inicio",
  "marcos": 1,
  "saude": {
   "uso": "verde",
   "resultado": "verde",
   "resposta": "verde",
   "relacao": "verde"
  },
  "proximo": {
   "data": "2026-12-08",
   "texto": "A reunião de início: os objetivos, os acessos e o cronograma"
  },
  "historico": [
   {
    "quando": "04/12",
    "texto": "Indicou a Contábil Prisma · Gabriel"
   },
   {
    "quando": "30/11",
    "texto": "Boas-vindas (E17) e o grupo do projeto no WhatsApp · Gabriel"
   },
   {
    "quando": "30/11",
    "texto": "Contrato assinado: R$ 18.200 · Gabriel"
   }
  ],
  "lead": "alvo",
  "primeiroGanho": null,
  "cs": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 },
 {
  "id": "sorriso-pleno",
  "empresa": "Clínica Sorriso Pleno",
  "contato": "Aline Duarte",
  "cargo": "sócia",
  "setor": "Clínica",
  "cidade": "São Luís, MA",
  "origem": "Google",
  "desde": "2026-11-21",
  "valor": 14600,
  "fase": "inicio",
  "marcos": 2,
  "saude": {
   "uso": "verde",
   "resultado": "verde",
   "resposta": "amarelo",
   "relacao": "verde"
  },
  "proximo": {
   "data": "2026-12-21",
   "texto": "A primeira entrega no ar e o treinamento da recepção"
  },
  "historico": [
   {
    "quando": "04/12",
    "texto": "Resumo da semana no WhatsApp. A Aline respondeu depois de três dias · Gabriel"
   },
   {
    "quando": "25/11",
    "texto": "Reunião de início · Gabriel"
   },
   {
    "quando": "21/11",
    "texto": "Contrato assinado: R$ 14.600 · Gabriel"
   }
  ],
  "lead": "sorriso-pleno",
  "primeiroGanho": null,
  "cs": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 },
 {
  "id": "vale-norte",
  "empresa": "Logística Vale Norte",
  "contato": "Fábio Mendes",
  "cargo": "diretor",
  "setor": "Transportadora",
  "cidade": "Belém, PA",
  "origem": "BDR",
  "desde": "2026-11-14",
  "valor": 9800,
  "fase": "inicio",
  "marcos": 2,
  "saude": {
   "uso": "amarelo",
   "resultado": "verde",
   "resposta": "amarelo",
   "relacao": "verde"
  },
  "proximo": {
   "data": "2026-12-14",
   "texto": "A primeira entrega no ar: o rastreio das entregas para o cliente"
  },
  "historico": [
   {
    "quando": "01/12",
    "texto": "Pedimos o acesso ao sistema de fretes. Sem resposta até agora · Gabriel"
   },
   {
    "quando": "18/11",
    "texto": "Reunião de início · Gabriel"
   },
   {
    "quando": "14/11",
    "texto": "Contrato assinado: R$ 9.800 · Gabriel"
   }
  ],
  "lead": "vale-norte",
  "primeiroGanho": null,
  "cs": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 },
 {
  "id": "pilar",
  "empresa": "Construtora Pilar",
  "contato": "Marcelo Antunes",
  "cargo": "diretor",
  "setor": "Construção",
  "cidade": "Goiânia, GO",
  "origem": "Google",
  "desde": "2026-09-02",
  "valor": 22400,
  "fase": "ativo",
  "marcos": 6,
  "saude": {
   "uso": "verde",
   "resultado": "verde",
   "resposta": "verde",
   "relacao": "verde"
  },
  "proximo": {
   "data": "2026-12-11",
   "texto": "O site com o portfólio de obras no ar, e o treinamento do comercial"
  },
  "historico": [
   {
    "quando": "01/12",
    "texto": "Revisão de resultado (dia 90): o orçamento sai em 1 dia, e não em 4. Autorizou o depoimento · Gabriel"
   },
   {
    "quando": "02/10",
    "texto": "Primeira entrega no ar: o orçamento das obras · Gabriel"
   },
   {
    "quando": "02/09",
    "texto": "Contrato assinado: R$ 22.400 · Gabriel"
   }
  ],
  "lead": null,
  "primeiroGanho": "O orçamento sai em 1 dia, e não em 4.",
  "cs": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 },
 {
  "id": "renova",
  "empresa": "Clínica Renova",
  "contato": "Paula Siqueira",
  "cargo": "sócia",
  "setor": "Clínica",
  "cidade": "Maringá, PR",
  "origem": "Instagram",
  "desde": "2026-10-10",
  "valor": 12900,
  "fase": "ativo",
  "marcos": 4,
  "saude": {
   "uso": "verde",
   "resultado": "vermelho",
   "resposta": "verde",
   "relacao": "amarelo"
  },
  "proximo": {
   "data": "2026-12-09",
   "texto": "A segunda entrega no ar: o painel das faltas"
  },
  "historico": [
   {
    "quando": "03/12",
    "texto": "A Paula disse que as faltas não caíram como o esperado · Gabriel"
   },
   {
    "quando": "09/11",
    "texto": "Primeira revisão (dia 30): os lembretes saem sozinhos, mas as faltas caíram só 4% · Gabriel"
   },
   {
    "quando": "06/11",
    "texto": "Primeira entrega no ar: o lembrete das consultas · Gabriel"
   },
   {
    "quando": "10/10",
    "texto": "Contrato assinado: R$ 12.900 · Gabriel"
   }
  ],
  "lead": null,
  "primeiroGanho": "Os lembretes das consultas saem sozinhos pelo WhatsApp.",
  "cs": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 },
 {
  "id": "nogueira",
  "empresa": "Nogueira Contabilidade",
  "contato": "Sandra Nogueira",
  "cargo": "dona",
  "setor": "Contabilidade",
  "cidade": "Uberlândia, MG",
  "origem": "Indicação",
  "desde": "2026-07-15",
  "valor": 16000,
  "fase": "expansao",
  "marcos": 6,
  "saude": {
   "uso": "verde",
   "resultado": "verde",
   "resposta": "verde",
   "relacao": "verde"
  },
  "proximo": {
   "data": "2026-12-10",
   "texto": "O closer apresenta a proposta de expansão: o atendimento com IA no WhatsApp"
  },
  "historico": [
   {
    "quando": "02/12",
    "texto": "Pediu o atendimento com IA para responder os clientes à noite. Vai para uma proposta nova · Victor"
   },
   {
    "quando": "13/10",
    "texto": "Revisão de resultado (dia 90): nenhum lead sem resposta depois de 1 hora · Victor"
   },
   {
    "quando": "12/08",
    "texto": "Primeira entrega no ar: o funil de vendas e o CRM · Victor"
   },
   {
    "quando": "15/07",
    "texto": "Contrato assinado: R$ 16.000 · Gabriel"
   }
  ],
  "lead": null,
  "primeiroGanho": "Nenhum lead do site fica sem resposta depois de 1 hora.",
  "cs": {
   "ini": "VM",
   "nome": "Victor"
  }
 }
];

export const PROJETOS: Projeto[] = [
 {
  "id": "alvo-orcamento",
  "nome": "Orçamento das obras",
  "cliente": "alvo",
  "tipo": "Sistema",
  "fase": 1,
  "comecou": "2026-11-30",
  "prazo": "2026-12-30",
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  },
  "historico": [
   {
    "quando": "03/12",
    "texto": "Foi para Desenho · Gabriel"
   },
   {
    "quando": "30/11",
    "texto": "Diagnóstico: o plano do diagnóstico virou o escopo · Gabriel"
   }
  ],
  "espera": null,
  "noAr": null
 },
 {
  "id": "sorriso-agenda",
  "nome": "Agenda e confirmação pelo WhatsApp",
  "cliente": "sorriso-pleno",
  "tipo": "Automação",
  "fase": 2,
  "comecou": "2026-11-21",
  "prazo": "2026-12-21",
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  },
  "historico": [
   {
    "quando": "01/12",
    "texto": "Foi para Construção · Gabriel"
   },
   {
    "quando": "25/11",
    "texto": "Foi para Desenho · Gabriel"
   }
  ],
  "espera": null,
  "noAr": null
 },
 {
  "id": "vale-rastreio",
  "nome": "Rastreio das entregas",
  "cliente": "vale-norte",
  "tipo": "Sistema",
  "fase": 2,
  "comecou": "2026-11-14",
  "prazo": "2026-12-14",
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  },
  "historico": [
   {
    "quando": "01/12",
    "texto": "Esperando o acesso ao sistema de fretes · Gabriel"
   },
   {
    "quando": "24/11",
    "texto": "Foi para Construção · Gabriel"
   }
  ],
  "espera": "O acesso ao sistema de fretes, pedido em 01/12",
  "noAr": null
 },
 {
  "id": "pilar-site",
  "nome": "Site com o portfólio de obras",
  "cliente": "pilar",
  "tipo": "Site",
  "fase": 4,
  "comecou": "2026-10-20",
  "prazo": "2026-12-11",
  "resp": {
   "ini": "VM",
   "nome": "Victor"
  },
  "historico": [
   {
    "quando": "02/12",
    "texto": "Foi para Treinamento · Victor"
   },
   {
    "quando": "25/11",
    "texto": "Foi para Integração · Victor"
   }
  ],
  "espera": null,
  "noAr": null
 },
 {
  "id": "renova-painel",
  "nome": "Painel das faltas",
  "cliente": "renova",
  "tipo": "Sistema",
  "fase": 3,
  "comecou": "2026-11-09",
  "prazo": "2026-12-02",
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  },
  "historico": [
   {
    "quando": "27/11",
    "texto": "Foi para Integração. A ligação com a agenda da clínica atrasou · Gabriel"
   },
   {
    "quando": "16/11",
    "texto": "Foi para Construção · Gabriel"
   }
  ],
  "espera": null,
  "noAr": null
 },
 {
  "id": "pilar-orcamento",
  "nome": "Orçamento em 1 dia",
  "cliente": "pilar",
  "tipo": "Sistema",
  "fase": 5,
  "comecou": "2026-09-02",
  "prazo": "2026-10-02",
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  },
  "historico": [
   {
    "quando": "01/12",
    "texto": "Revisão de resultado: de 4 dias para 1 · Gabriel"
   },
   {
    "quando": "02/10",
    "texto": "No ar. Foi para Acompanhamento · Gabriel"
   }
  ],
  "espera": null,
  "noAr": "2026-10-02"
 },
 {
  "id": "renova-lembretes",
  "nome": "Lembrete das consultas",
  "cliente": "renova",
  "tipo": "Automação",
  "fase": 5,
  "comecou": "2026-10-10",
  "prazo": "2026-11-06",
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  },
  "historico": [
   {
    "quando": "09/11",
    "texto": "Primeira revisão: as faltas caíram 4% · Gabriel"
   },
   {
    "quando": "06/11",
    "texto": "No ar. Foi para Acompanhamento · Gabriel"
   }
  ],
  "espera": null,
  "noAr": "2026-11-06"
 },
 {
  "id": "nogueira-funil",
  "nome": "Funil de vendas e CRM",
  "cliente": "nogueira",
  "tipo": "Funil",
  "fase": 5,
  "comecou": "2026-07-15",
  "prazo": "2026-08-12",
  "resp": {
   "ini": "VM",
   "nome": "Victor"
  },
  "historico": [
   {
    "quando": "13/10",
    "texto": "Revisão de resultado: nenhum lead sem resposta depois de 1 hora · Victor"
   },
   {
    "quando": "12/08",
    "texto": "No ar. Foi para Acompanhamento · Victor"
   }
  ],
  "espera": null,
  "noAr": "2026-08-12"
 }
];

export const CONTRATOS: Contrato[] = [
 {
  "id": "ferraz-lemos",
  "numero": "2026-007",
  "empresa": "Ferraz & Lemos Advocacia",
  "contato": "Juliana Ferraz",
  "projeto": "Controle dos prazos dos processos",
  "tipo": "Sistema",
  "opcao": "Completo",
  "valor": 16800,
  "estado": "assinatura",
  "aceite": "2026-12-04",
  "enviado": "2026-12-04",
  "assinado": null,
  "parcelas": [
   {
    "nome": "Entrada",
    "quando": "Na assinatura",
    "valor": 6720,
    "vence": null,
    "paga": null
   },
   {
    "nome": "Segunda parcela",
    "quando": "Na aprovação da construção",
    "valor": 5040,
    "vence": null,
    "paga": null
   },
   {
    "nome": "Terceira parcela",
    "quando": "Na primeira entrega no ar",
    "valor": 5040,
    "vence": null,
    "paga": null
   }
  ],
  "historico": [
   {
    "quando": "04/12",
    "texto": "Contrato enviado para a assinatura eletrônica da Juliana e do Dr. Lemos · Gabriel"
   },
   {
    "quando": "04/12",
    "texto": "Aceitou a opção completa na ligação do follow-up · Gabriel"
   }
  ],
  "cliente": null,
  "lead": "ferraz-lemos",
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 },
 {
  "id": "alvo",
  "numero": "2026-006",
  "empresa": "Engenharia Alvo",
  "contato": "Ricardo Tavares",
  "projeto": "Orçamento das obras",
  "tipo": "Sistema",
  "opcao": "Completo",
  "valor": 18200,
  "estado": "vigente",
  "aceite": "2026-11-27",
  "enviado": "2026-11-28",
  "assinado": "2026-11-30",
  "parcelas": [
   {
    "nome": "Entrada",
    "quando": "Na assinatura",
    "valor": 7280,
    "vence": "2026-11-30",
    "paga": "2026-12-01"
   },
   {
    "nome": "Segunda parcela",
    "quando": "Na aprovação da construção",
    "valor": 5460,
    "vence": null,
    "paga": null
   },
   {
    "nome": "Terceira parcela",
    "quando": "Na primeira entrega no ar",
    "valor": 5460,
    "vence": null,
    "paga": null
   }
  ],
  "historico": [
   {
    "quando": "01/12",
    "texto": "Entrada paga: R$ 7.280 · Gabriel"
   },
   {
    "quando": "30/11",
    "texto": "Contrato assinado · Gabriel"
   },
   {
    "quando": "28/11",
    "texto": "Contrato enviado para a assinatura · Gabriel"
   }
  ],
  "cliente": "alvo",
  "lead": "alvo",
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 },
 {
  "id": "sorriso-pleno",
  "numero": "2026-005",
  "empresa": "Clínica Sorriso Pleno",
  "contato": "Aline Duarte",
  "projeto": "Agenda e confirmação pelo WhatsApp",
  "tipo": "Automação",
  "opcao": "Essencial",
  "valor": 14600,
  "estado": "vigente",
  "aceite": "2026-11-19",
  "enviado": "2026-11-19",
  "assinado": "2026-11-21",
  "parcelas": [
   {
    "nome": "Entrada",
    "quando": "Na assinatura",
    "valor": 5840,
    "vence": "2026-11-21",
    "paga": "2026-11-21"
   },
   {
    "nome": "Segunda parcela",
    "quando": "Na aprovação da construção",
    "valor": 4380,
    "vence": null,
    "paga": null
   },
   {
    "nome": "Terceira parcela",
    "quando": "Na primeira entrega no ar",
    "valor": 4380,
    "vence": null,
    "paga": null
   }
  ],
  "historico": [
   {
    "quando": "21/11",
    "texto": "Entrada paga: R$ 5.840 · Gabriel"
   },
   {
    "quando": "21/11",
    "texto": "Contrato assinado · Gabriel"
   }
  ],
  "cliente": "sorriso-pleno",
  "lead": "sorriso-pleno",
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 },
 {
  "id": "vale-norte",
  "numero": "2026-004",
  "empresa": "Logística Vale Norte",
  "contato": "Fábio Mendes",
  "projeto": "Rastreio das entregas",
  "tipo": "Sistema",
  "opcao": "Essencial",
  "valor": 9800,
  "estado": "vigente",
  "aceite": "2026-11-12",
  "enviado": "2026-11-12",
  "assinado": "2026-11-14",
  "parcelas": [
   {
    "nome": "Entrada",
    "quando": "Na assinatura",
    "valor": 3920,
    "vence": "2026-11-14",
    "paga": "2026-11-14"
   },
   {
    "nome": "Segunda parcela",
    "quando": "Na aprovação da construção",
    "valor": 2940,
    "vence": null,
    "paga": null
   },
   {
    "nome": "Terceira parcela",
    "quando": "Na primeira entrega no ar",
    "valor": 2940,
    "vence": null,
    "paga": null
   }
  ],
  "historico": [
   {
    "quando": "14/11",
    "texto": "Entrada paga: R$ 3.920 · Gabriel"
   },
   {
    "quando": "14/11",
    "texto": "Contrato assinado · Gabriel"
   }
  ],
  "cliente": "vale-norte",
  "lead": "vale-norte",
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 },
 {
  "id": "renova",
  "numero": "2026-003",
  "empresa": "Clínica Renova",
  "contato": "Paula Siqueira",
  "projeto": "Lembrete das consultas e painel das faltas",
  "tipo": "Automação",
  "opcao": "Completo",
  "valor": 12900,
  "estado": "vigente",
  "aceite": "2026-10-08",
  "enviado": "2026-10-08",
  "assinado": "2026-10-10",
  "parcelas": [
   {
    "nome": "Entrada",
    "quando": "Na assinatura",
    "valor": 5160,
    "vence": "2026-10-10",
    "paga": "2026-10-10"
   },
   {
    "nome": "Segunda parcela",
    "quando": "Na aprovação da construção",
    "valor": 3870,
    "vence": "2026-10-28",
    "paga": "2026-10-28"
   },
   {
    "nome": "Terceira parcela",
    "quando": "Na primeira entrega no ar",
    "valor": 3870,
    "vence": "2026-11-26",
    "paga": null
   }
  ],
  "historico": [
   {
    "quando": "01/12",
    "texto": "Lembrete da terceira parcela por e-mail, sem resposta · Gabriel"
   },
   {
    "quando": "06/11",
    "texto": "Primeira entrega no ar: a terceira parcela vence em 26/11 · Gabriel"
   },
   {
    "quando": "28/10",
    "texto": "Segunda parcela paga: R$ 3.870 · Gabriel"
   },
   {
    "quando": "10/10",
    "texto": "Contrato assinado e entrada paga · Gabriel"
   }
  ],
  "cliente": "renova",
  "lead": null,
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 },
 {
  "id": "pilar",
  "numero": "2026-002",
  "empresa": "Construtora Pilar",
  "contato": "Marcelo Antunes",
  "projeto": "Orçamento em 1 dia e site com o portfólio",
  "tipo": "Sistema",
  "opcao": "Completo",
  "valor": 22400,
  "estado": "vigente",
  "aceite": "2026-08-29",
  "enviado": "2026-08-31",
  "assinado": "2026-09-02",
  "parcelas": [
   {
    "nome": "Entrada",
    "quando": "Na assinatura",
    "valor": 8960,
    "vence": "2026-09-02",
    "paga": "2026-09-02"
   },
   {
    "nome": "Segunda parcela",
    "quando": "Na aprovação da construção",
    "valor": 6720,
    "vence": "2026-09-18",
    "paga": "2026-09-18"
   },
   {
    "nome": "Terceira parcela",
    "quando": "Na primeira entrega no ar",
    "valor": 6720,
    "vence": "2026-10-02",
    "paga": "2026-10-02"
   }
  ],
  "historico": [
   {
    "quando": "02/10",
    "texto": "Terceira parcela paga. Contrato quitado · Gabriel"
   },
   {
    "quando": "18/09",
    "texto": "Segunda parcela paga · Gabriel"
   },
   {
    "quando": "02/09",
    "texto": "Contrato assinado e entrada paga · Gabriel"
   }
  ],
  "cliente": "pilar",
  "lead": null,
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 },
 {
  "id": "nogueira",
  "numero": "2026-001",
  "empresa": "Nogueira Contabilidade",
  "contato": "Sandra Nogueira",
  "projeto": "Funil de vendas e CRM",
  "tipo": "Funil",
  "opcao": "Essencial",
  "valor": 16000,
  "estado": "vigente",
  "aceite": "2026-07-13",
  "enviado": "2026-07-13",
  "assinado": "2026-07-15",
  "parcelas": [
   {
    "nome": "Entrada",
    "quando": "Na assinatura",
    "valor": 6400,
    "vence": "2026-07-15",
    "paga": "2026-07-15"
   },
   {
    "nome": "Segunda parcela",
    "quando": "Na aprovação da construção",
    "valor": 4800,
    "vence": "2026-07-30",
    "paga": "2026-07-30"
   },
   {
    "nome": "Terceira parcela",
    "quando": "Na primeira entrega no ar",
    "valor": 4800,
    "vence": "2026-08-12",
    "paga": "2026-08-12"
   }
  ],
  "historico": [
   {
    "quando": "12/08",
    "texto": "Terceira parcela paga. Contrato quitado · Victor"
   },
   {
    "quando": "30/07",
    "texto": "Segunda parcela paga · Victor"
   },
   {
    "quando": "15/07",
    "texto": "Contrato assinado e entrada paga · Victor"
   }
  ],
  "cliente": "nogueira",
  "lead": null,
  "resp": {
   "ini": "GA",
   "nome": "Gabriel"
  }
 }
];
