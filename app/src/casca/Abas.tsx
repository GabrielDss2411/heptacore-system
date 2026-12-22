import { useRef, type KeyboardEvent } from 'react';

// As abas que filtram uma lista, com a quantidade ao lado do nome (componente "abas" do sistema.css). As setas, o Home e
// o End andam entre elas, e só a aba escolhida entra no Tab, como pede o padrão das abas (WAI-ARIA).
// Pendente para a biblioteca: virar o componente Abas, com o Radix (kit/skills/componentes.md).

/** `id` e `controla` ligam a aba ao painel que ela mostra (aria-controls), quando as abas trocam o conteúdo, e não só filtram. */
export type Aba = { valor: string; texto: string; quantidade?: number; id?: string; controla?: string };

type AbasProps = {
  abas: Aba[];
  escolhida: string;
  aoEscolher: (valor: string) => void;
  /** O que as abas filtram, para o leitor de tela ("Filtrar os leads"). */
  rotulo: string;
  className?: string;
};

export function Abas({ abas, escolhida, aoEscolher, rotulo, className }: AbasProps) {
  const lista = useRef<HTMLDivElement>(null);
  const tecla = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const n = abas.length;
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
    aoEscolher(abas[j].valor);
    lista.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[j]?.focus();
  };
  return (
    <div ref={lista} className={'abas' + (className ? ' ' + className : '')} role="tablist" aria-label={rotulo}>
      {abas.map((aba, i) => {
        const sim = aba.valor === escolhida;
        return (
          <button
            key={aba.valor}
            id={aba.id}
            aria-controls={aba.controla}
            className="abas__aba"
            type="button"
            role="tab"
            aria-selected={sim}
            tabIndex={sim ? 0 : -1}
            onClick={() => aoEscolher(aba.valor)}
            onKeyDown={(e) => tecla(e, i)}
          >
            {aba.texto}
            {aba.quantidade !== undefined && <span className="abas__quantidade">{aba.quantidade}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Escolhe a aba pelo endereço (?aba=), como no protótipo, e guarda a escolha nele, para o link mostrar a mesma aba. */
export function abaDoEndereco(busca: URLSearchParams, validas: string[], padrao: string) {
  const a = busca.get('aba');
  return a && validas.includes(a) ? a : padrao;
}
