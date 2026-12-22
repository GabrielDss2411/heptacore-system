import type { HTMLAttributes } from 'react';
import { juntar } from '../../utilidades/juntar';
import estilos from './Avatar.module.css';

export type AvatarProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** O nome da pessoa. O avatar mostra as iniciais do primeiro e do último nome. */
  nome: string;
  /** `m` (32px) nas listas e na gaveta; `p` (24px) dentro do card do funil. */
  tamanho?: 'm' | 'p';
  /** Quando o nome não está escrito ao lado, o avatar passa a ser lido ("Gabriel Souza"). */
  sozinho?: boolean;
};

/** As duas iniciais: a do primeiro nome e a do último. "gabriel de souza" → "GS". */
export function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toLocaleUpperCase('pt-BR');
}

/** As iniciais da pessoa num quadrado de cantos quase retos (a marca não usa o círculo). Veja Avatar.md. */
export function Avatar({ nome, tamanho = 'm', sozinho = false, className, ...resto }: AvatarProps) {
  const leitura = sozinho ? { role: 'img', 'aria-label': nome, title: nome } : { 'aria-hidden': true };
  return (
    <span className={juntar(estilos.avatar, tamanho === 'p' && estilos.p, className)} {...leitura} {...resto}>
      {iniciais(nome)}
    </span>
  );
}
