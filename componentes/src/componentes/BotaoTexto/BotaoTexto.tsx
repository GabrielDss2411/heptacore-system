import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icone, type NomeDoIcone } from '../../icones/Icone';
import { juntar } from '../../utilidades/juntar';
import estilos from './BotaoTexto.module.css';

export type BotaoTextoProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  /** Um ícone antes do texto. */
  icone?: NomeDoIcone;
  /** O texto: um verbo curto ("Voltar", "Limpar filtros"). */
  children: ReactNode;
};

/** A ação de menor peso, sem fundo e sem borda. Veja BotaoTexto.md. */
export function BotaoTexto({ icone, children, className, type = 'button', ...resto }: BotaoTextoProps) {
  return (
    <button className={juntar(estilos.botaoTexto, className)} type={type} {...resto}>
      {icone && <Icone nome={icone} />}
      {children}
    </button>
  );
}
