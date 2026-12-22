import { useEffect, useRef } from 'react';
import { mosaicoCodigo } from './marca';

type MosaicoProps = {
  className?: string;
  /** Os data-* do mosaico da marca (marca/design-system/elementos/mosaico.js): estilo, forma, cores, celula, semente, anima. */
  dados: Record<string, string | true>;
};

/** O mosaico da marca num componente. O script da marca monta o desenho em todos os [data-mosaico] da página quando roda;
 *  aqui ele roda de novo cada vez que um mosaico aparece, com os que já estão montados escondidos dele, para não montar
 *  duas vezes. Pendente: o mosaico da marca exportar uma função que monta um elemento só (pedido para o repositório marca). */
export function Mosaico({ className, dados }: MosaicoProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    // no navegador dos testes (jsdom) não há canvas: o painel fica só com o azul do CSS
    if (!el || el.dataset.montado || /jsdom/i.test(navigator.userAgent)) return;
    const montados = [...document.querySelectorAll<HTMLElement>('[data-mosaico][data-montado]')];
    montados.forEach((m) => m.removeAttribute('data-mosaico'));
    el.dataset.montado = '1';
    try {
      new Function(mosaicoCodigo)();
    } catch {
      /* sem canvas (como nos testes), o painel fica só com o azul do CSS */
    }
    montados.forEach((m) => m.setAttribute('data-mosaico', ''));
  }, []);
  const atributos = Object.fromEntries(Object.entries(dados).map(([k, v]) => [`data-${k}`, v === true ? '' : v]));
  return <div ref={ref} className={className} data-mosaico="" aria-hidden="true" {...atributos} />;
}
