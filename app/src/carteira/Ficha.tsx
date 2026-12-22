import type { ReactNode } from 'react';
import { BotaoIcone, Selo, type TomDoSelo } from '@heptacore/componentes';
import { Dialogo } from '../casca/Dialogo';

// A ficha (7.3, 8.3 e 9.3): abre por cima da lista, à direita, como a gaveta do lead. O selo, o nome, o subtítulo, as ações
// e o corpo vêm de quem abre (o projeto ou o contrato). Fechar devolve o foco para o item que abriu ([data-abrir-ficha]).

type FichaProps = {
  aberta: boolean;
  aoFechar: () => void;
  /** "Fechar o projeto", "Fechar o contrato". */
  rotuloFechar: string;
  selo: { tom: TomDoSelo; nome: string };
  titulo: string;
  subtitulo: string;
  acoes: ReactNode;
  children: ReactNode;
};

export function Ficha({ aberta, aoFechar, rotuloFechar, selo, titulo, subtitulo, acoes, children }: FichaProps) {
  return (
    <Dialogo aberto={aberta} aoFechar={aoFechar} className="gaveta" rotuloId="ficha-titulo">
      <div className="gaveta__topo">
        <div>
          <Selo tom={selo.tom}>{selo.nome}</Selo>
          <h2 className="gaveta__titulo" id="ficha-titulo" tabIndex={-1} data-foco-inicial="">{titulo}</h2>
          <p className="gaveta__subtitulo">{subtitulo}</p>
        </div>
        <BotaoIcone icone="fechar" rotulo={rotuloFechar} onClick={aoFechar} />
      </div>
      <div className="gaveta__acoes">{acoes}</div>
      <div className="gaveta__corpo">{children}</div>
    </Dialogo>
  );
}

/** Um bloco da ficha, com o rótulo em cima. */
export function Bloco({ id, rotulo, children }: { id: string; rotulo: string; children: ReactNode }) {
  return (
    <section className="gaveta__bloco" aria-labelledby={'ficha-' + id}>
      <h3 className="gaveta__rotulo" id={'ficha-' + id}>{rotulo}</h3>
      {children}
    </section>
  );
}

/** A ficha aberta pelo endereço (?ficha=id), e o fechar que devolve o foco para quem abriu. */
export function focarQuemAbriu(id: string | null) {
  setTimeout(() => document.querySelector<HTMLElement>(`[data-abrir-ficha="${id}"]`)?.focus());
}
