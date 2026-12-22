import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Icone, type NomeDoIcone } from '../../icones/Icone';
import { juntar } from '../../utilidades/juntar';
import estilos from './Botao.module.css';

type Comum = {
  /** O peso da ação. Só um `principal` por tela; o resto é `contorno`. */
  variante?: 'principal' | 'contorno';
  /** `m` (48px, ocupa a largura toda) nos formulários; `p` (40px, na largura do texto) nas barras, gavetas e janelas. */
  tamanho?: 'm' | 'p';
  /** Um ícone antes do texto. */
  icone?: NomeDoIcone;
  /** Um ícone depois do texto, como a seta de "seguir". */
  iconeDepois?: NomeDoIcone;
  /** O texto do botão: um verbo que diz o que acontece ("Entrar", "Salvar a proposta"). */
  children: ReactNode;
};

type ComoBotao = Comum &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    href?: undefined;
    /** Enquanto espera a resposta: mostra o `textoCarregando` com o ícone girando e trava o botão. */
    carregando?: boolean;
    /** O que está acontecendo, no gerúndio e com reticências ("Entrando…"). Obrigatório quando `carregando` pode ser verdadeiro. */
    textoCarregando?: string;
  };

type ComoLink = Comum &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
    /** Com `href`, o botão vira um link com cara de botão: para levar a outra página, e não para fazer uma ação. */
    href: string;
    carregando?: never;
    textoCarregando?: never;
  };

export type BotaoProps = ComoBotao | ComoLink;

/** A ação de uma tela. Veja Botao.md: para que serve, quando usar e os critérios de aceite. */
export function Botao(props: BotaoProps) {
  const { variante = 'contorno', tamanho = 'm', icone, iconeDepois, children, className, ...resto } = props;
  const classes = juntar(estilos.botao, estilos[variante], tamanho === 'p' && estilos.p, className);
  const miolo = (
    <>
      {icone && <Icone nome={icone} />}
      {children}
      {iconeDepois && <Icone nome={iconeDepois} />}
    </>
  );

  if (resto.href !== undefined) {
    const { carregando: _c, textoCarregando: _t, ...link } = resto as ComoLink;
    return (
      <a className={classes} {...link}>
        {miolo}
      </a>
    );
  }

  const { carregando = false, textoCarregando, type = 'button', disabled, ...botao } = resto as ComoBotao;
  return (
    <button className={classes} type={type} disabled={disabled || carregando} aria-busy={carregando || undefined} {...botao}>
      {carregando ? (
        <>
          <Icone nome="girando" className={estilos.girando} />
          {textoCarregando ?? children}
        </>
      ) : (
        miolo
      )}
    </button>
  );
}
