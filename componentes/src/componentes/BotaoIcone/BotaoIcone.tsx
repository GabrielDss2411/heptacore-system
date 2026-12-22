import type { ButtonHTMLAttributes } from 'react';
import { Icone, type NomeDoIcone } from '../../icones/Icone';
import { juntar } from '../../utilidades/juntar';
import estilos from './BotaoIcone.module.css';

export type BotaoIconeProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> & {
  /** O ícone que aparece. */
  icone: NomeDoIcone;
  /** O que o botão faz, para o leitor de tela e para a dica do mouse ("Fechar", "Recolher o menu"). Obrigatório. */
  rotulo: string;
};

/** O botão só com ícone, com 40px. O rótulo é obrigatório. Veja BotaoIcone.md. */
export function BotaoIcone({ icone, rotulo, className, type = 'button', title, ...resto }: BotaoIconeProps) {
  return (
    <button className={juntar(estilos.botaoIcone, className)} type={type} aria-label={rotulo} title={title ?? rotulo} {...resto}>
      <Icone nome={icone} />
    </button>
  );
}
