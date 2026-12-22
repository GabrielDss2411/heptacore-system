import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { juntar } from '../../utilidades/juntar';
import estilos from './Link.module.css';

export type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
  /** Para onde leva. */
  href: string;
  /** `nota`: 14px, para o link dentro de uma nota ou de um rodapé. */
  tamanho?: 'normal' | 'nota';
  /** O texto: diz para onde leva ("Criar uma senha nova"), nunca "clique aqui". */
  children: ReactNode;
};

/** O link sublinhado, para levar a outra página ou abrir um documento. Veja Link.md. */
export function Link({ tamanho = 'normal', className, children, target, rel, ...resto }: LinkProps) {
  // Um link que abre em outra aba ganha o rel de segurança, para a página aberta não controlar esta.
  const relSeguro = target === '_blank' ? (rel ?? 'noopener noreferrer') : rel;
  return (
    <a className={juntar(estilos.link, tamanho === 'nota' && estilos.nota, className)} target={target} rel={relSeguro} {...resto}>
      {children}
    </a>
  );
}
