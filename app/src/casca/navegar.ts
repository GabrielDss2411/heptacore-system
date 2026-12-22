import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router';

/** Liga um link (<a>) ou um botão com href às rotas do app, sem recarregar a página. O Ctrl, o Cmd e o botão do meio
 *  continuam abrindo em outra aba, como num link comum. */
export function useIr() {
  const navigate = useNavigate();
  return (para: string) => ({
    href: para,
    onClick: (e: MouseEvent<HTMLElement>) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigate(para);
    },
  });
}

/** Os dados que seguem de uma tela para a outra pelo endereço, como no protótipo (?email=, ?nome=). */
export function comEmail(caminho: string, email: string) {
  return email.trim() ? `${caminho}?email=${encodeURIComponent(email.trim())}` : caminho;
}
