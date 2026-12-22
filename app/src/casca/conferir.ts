// A conferência dos formulários de entrada, com as mensagens do fluxo 1 (2-especificacao/flows/01-login.md).
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function erroDoEmail(valor: string) {
  const v = valor.trim();
  if (!v) return 'Digite o seu e-mail.';
  if (!EMAIL.test(v)) return 'Confira o e-mail. Ele precisa ter o @ e o domínio, como nome@heptacore.com.br.';
  return '';
}
