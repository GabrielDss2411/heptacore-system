import type { Pessoa } from './tipos';

// A equipe da HeptaCore, com as iniciais do avatar e o papel no menu. Na stack, vem da conta de cada pessoa.
export const EQUIPE: Record<string, Pessoa & { papel: string }> = {
  Victor: { ini: 'VM', nome: 'Victor', papel: 'Cofundador' },
  Gabriel: { ini: 'GA', nome: 'Gabriel', papel: 'Cofundador' },
};

/** A pessoa da equipe pelo nome; quem não está na lista ganha as duas primeiras letras do nome. */
export function pessoaDoNome(nome: string) {
  return EQUIPE[nome] ?? { ini: nome.slice(0, 2).toUpperCase(), nome, papel: 'Equipe' };
}
