import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import * as Radix from '@radix-ui/react-dropdown-menu';
import { Icone, type NomeDoIcone } from '../../icones/Icone';
import { juntar } from '../../utilidades/juntar';
import estilos from './MenuSuspenso.module.css';

/** Uma ação do menu, ou o traço que separa dois grupos. */
export type ItemDoMenu =
  | {
      /** O que a ação faz, um verbo ("Mudar o dono", "Copiar o WhatsApp"). */
      texto: string;
      /** O ícone antes do texto. */
      icone?: NomeDoIcone;
      /** Chamado quando a pessoa escolhe a ação. O menu fecha sozinho. */
      aoEscolher: () => void;
      /** A ação que apaga ou tira algo ("Marcar como perdido"): fica em vermelho e vai para o fim do menu. */
      perigo?: boolean;
      /** A ação aparece, mas não pode ser escolhida. */
      desativado?: boolean;
    }
  | 'separador';

export type MenuSuspensoProps = {
  /** As ações, na ordem do menu. */
  itens: ItemDoMenu[];
  /** O nome do botão que abre o menu, para o leitor de tela ("Mais ações do lead"). Obrigatório. */
  rotulo: string;
  /** O botão que abre o menu. Sem ele, entra o botão de ícone com os três pontos. */
  gatilho?: ReactNode;
  /** De que lado o menu se alinha ao botão. */
  alinhar?: 'inicio' | 'fim';
  className?: string;
};

/** O menu suspenso: as ações que não cabem na tela, atrás de um botão. Feito com o Radix Dropdown Menu. Veja MenuSuspenso.md. */
export function MenuSuspenso({ itens, rotulo, gatilho, alinhar = 'fim', className }: MenuSuspensoProps) {
  // o menu abre dentro da janela ou da gaveta (o <dialog> nativo fica na camada de cima e cobriria o menu)
  const ancora = useRef<HTMLSpanElement>(null);
  const [camada, setCamada] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => setCamada(ancora.current?.closest('dialog') ?? null), []);

  return (
    <Radix.Root modal={false}>
      <span ref={ancora} className={estilos.ancora}>
        <Radix.Trigger asChild>
          {gatilho ?? (
            <button type="button" className={juntar(estilos.gatilho, className)} aria-label={rotulo} title={rotulo}>
              <Icone nome="reticencias" />
            </button>
          )}
        </Radix.Trigger>
      </span>
      <Radix.Portal container={camada ?? undefined}>
        <Radix.Content className={estilos.menu} align={alinhar === 'fim' ? 'end' : 'start'} sideOffset={4} collisionPadding={8} aria-label={rotulo}>
          {itens.map((item, i) =>
            item === 'separador' ? (
              <Radix.Separator key={'separador-' + i} className={estilos.separador} />
            ) : (
              <Radix.Item key={item.texto} className={juntar(estilos.item, item.perigo && estilos.perigo)} disabled={item.desativado} onSelect={item.aoEscolher}>
                {item.icone && <Icone nome={item.icone} />}
                {item.texto}
              </Radix.Item>
            ),
          )}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
