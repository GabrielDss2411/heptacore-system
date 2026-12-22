import { useEffect, useRef, type ReactNode } from 'react';

// O <dialog> nativo, aberto como modal (com o véu, o foco preso e o Esc), para a gaveta e a janela do sistema.css.
// O clique no véu, fora da caixa, fecha. O foco começa no elemento com data-foco-inicial. Pendente para a biblioteca: virar a Gaveta e a Janela, com o Radix.

type DialogoProps = {
  aberto: boolean;
  aoFechar: () => void;
  /** "gaveta" (à direita, por cima da tela) ou "janela" (no centro). */
  className: 'gaveta' | 'janela';
  /** O id do título, que dá o nome do diálogo para o leitor de tela. */
  rotuloId: string;
  children: ReactNode;
};

export function Dialogo({ aberto, aoFechar, className, rotuloId, children }: DialogoProps) {
  const ref = useRef<HTMLDialogElement>(null);
  // o clique fecha só quando começou no véu: ao escolher uma opção da Selecao, a lista some antes do clique terminar, e o
  // clique cai no próprio <dialog>, como se fosse no véu
  const comecouNoVeu = useRef(false);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberto && !d.open) {
      d.showModal();
      // o showModal leva o foco para o primeiro elemento focável; o foco vai para o que a tela marcou (data-foco-inicial)
      d.querySelector<HTMLElement>('[data-foco-inicial]')?.focus();
    }
    if (!aberto && d.open) d.close();
  }, [aberto]);
  return (
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={rotuloId}
      onClose={() => aberto && aoFechar()}
      onPointerDown={(e) => { comecouNoVeu.current = e.target === ref.current; }}
      onClick={(e) => e.target === ref.current && comecouNoVeu.current && aoFechar()}
    >
      {aberto && children}
    </dialog>
  );
}
