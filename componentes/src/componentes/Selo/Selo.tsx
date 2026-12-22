import type { HTMLAttributes, ReactNode } from 'react';
import { juntar } from '../../utilidades/juntar';
import estilos from './Selo.module.css';

/** O tom do marcador: a posição no funil (início, meio, fim), o ganho, o alerta (tudo vermelho) e a atenção (só o marcador vermelho). */
export type TomDoSelo = 'neutro' | 'inicio' | 'meio' | 'fim' | 'ganho' | 'alerta' | 'atencao';

export type SeloProps = HTMLAttributes<HTMLSpanElement> & {
  /** O tom do marcador. O padrão é o neutro. */
  tom?: TomDoSelo;
  /** O texto do selo: a etapa ou o estado ("Diagnóstico marcado", "Sem resposta"). */
  children: ReactNode;
};

/** A etapa ou o estado, em texto, com o marcador quadrado da planta. Veja Selo.md. */
export function Selo({ tom = 'neutro', className, children, ...resto }: SeloProps) {
  return (
    <span className={juntar(estilos.selo, tom !== 'neutro' && estilos[tom], className)} {...resto}>
      {children}
    </span>
  );
}
