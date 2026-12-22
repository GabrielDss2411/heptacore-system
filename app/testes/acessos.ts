// Os acessos de cliente dos testes: o e-mail, o cliente da carteira e o nome de quem entra. No app, o papel e o cliente vêm
// da tabela perfis do Supabase (RT-12.01).
// Todos são fictícios (lista "Dados fictícios" do marca/briefing.md).

export const ACESSOS: Record<string, { cliente: string; nome: string }> = {
  'ricardo@engenhariaalvo.com.br': { cliente: 'alvo', nome: 'Ricardo Tavares' },
  'aline@sorrisopleno.com.br': { cliente: 'sorriso-pleno', nome: 'Aline Duarte' },
  'fabio@valenorte.com.br': { cliente: 'vale-norte', nome: 'Fábio Mendes' },
  'marcelo@construtorapilar.com.br': { cliente: 'pilar', nome: 'Marcelo Antunes' },
  'paula@clinicarenova.com.br': { cliente: 'renova', nome: 'Paula Siqueira' },
  'sandra@nogueiracontabil.com.br': { cliente: 'nogueira', nome: 'Sandra Nogueira' },
};

/** O acesso de cliente pelo e-mail, sem diferença de maiúsculas. */
export const acessoDoEmail = (email: string) => ACESSOS[email.trim().toLowerCase()];
