import type { InputHTMLAttributes, Ref, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { juntar } from '../../utilidades/juntar';
import estilos from './Campo.module.css';

type Tamanho = {
  /** `m` (48px, a largura toda) nos formulários; `p` (40px, na largura do conteúdo) na barra de filtros e na gaveta. */
  tamanho?: 'm' | 'p';
};

export type CampoProps = InputHTMLAttributes<HTMLInputElement> & Tamanho & { ref?: Ref<HTMLInputElement> };
export type CampoLongoProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { ref?: Ref<HTMLTextAreaElement> };
export type CampoEscolhaProps = SelectHTMLAttributes<HTMLSelectElement> &
  Tamanho & {
    /** As opções, na ordem em que aparecem. */
    opcoes: Array<{ valor: string; texto: string }>;
    ref?: Ref<HTMLSelectElement>;
  };

/** A caixa de texto de uma linha. Sozinho, só na busca (com aria-label); num formulário, use o CampoRotulado. Veja Campo.md. */
export function Campo({ tamanho = 'm', className, ...resto }: CampoProps) {
  return <input className={juntar(estilos.campo, tamanho === 'p' && estilos.p, className)} {...resto} />;
}

/** A caixa de texto longo, como a nota de passagem. */
export function CampoLongo({ className, ...resto }: CampoLongoProps) {
  return <textarea className={juntar(estilos.campo, estilos.longo, className)} {...resto} />;
}

/** A escolha de uma opção numa lista, como a etapa na gaveta e os filtros. */
export function CampoEscolha({ tamanho = 'm', opcoes, className, ...resto }: CampoEscolhaProps) {
  return (
    <select className={juntar(estilos.campo, estilos.escolha, tamanho === 'p' && estilos.p, className)} {...resto}>
      {opcoes.map((o) => (
        <option key={o.valor} value={o.valor}>
          {o.texto}
        </option>
      ))}
    </select>
  );
}
