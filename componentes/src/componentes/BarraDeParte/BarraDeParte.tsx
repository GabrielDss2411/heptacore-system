import type { HTMLAttributes } from 'react';
import { juntar } from '../../utilidades/juntar';
import estilos from './BarraDeParte.module.css';

export type BarraDeParteProps = HTMLAttributes<HTMLDivElement> & {
  /** O nome do item ("Marketing e anúncios"). */
  rotulo: string;
  /** O valor do item, já formatado ("R$ 1.200,00"). */
  valor: string;
  /** A parte do item no total, de 0 a 100. A porcentagem aparece arredondada, e o trilho, na proporção. */
  parte: number;
  /** Uma linha a mais embaixo do nome, curta ("3 lançamentos"). */
  detalhe?: string;
  /** O tom do trilho: `destaque` (o azul da marca, o padrão) ou `neutro`. */
  tom?: 'destaque' | 'neutro';
};

/** A parte de um item num total: o nome, o valor, a porcentagem e o trilho. Veja BarraDeParte.md. */
export function BarraDeParte({ rotulo, valor, parte, detalhe, tom = 'destaque', className, ...resto }: BarraDeParteProps) {
  const p = Math.max(0, Math.min(100, parte));
  const texto = (p > 0 && p < 1 ? '<1' : String(Math.round(p))) + '%';
  return (
    <div className={juntar(estilos.parte, className)} {...resto}>
      <span className={estilos.topo}>
        <span className={estilos.rotulo}>{rotulo}{detalhe && <span className={estilos.detalhe}>{detalhe}</span>}</span>
        <span className={estilos.valor}>{valor} <span className={estilos.porcentagem}>· {texto}</span></span>
      </span>
      <span className={estilos.trilho} aria-hidden="true">
        <span className={juntar(estilos.cheio, tom === 'neutro' && estilos.neutro)} style={{ width: p + '%' }} />
      </span>
    </div>
  );
}
