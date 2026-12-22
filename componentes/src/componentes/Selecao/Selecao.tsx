import { useLayoutEffect, useRef, useState } from 'react';
import * as Radix from '@radix-ui/react-select';
import { Icone, type NomeDoIcone } from '../../icones/Icone';
import { juntar } from '../../utilidades/juntar';
import estilos from './Selecao.module.css';

/** Uma opção da seleção. */
export type OpcaoDaSelecao = {
  /** O valor guardado (nunca vazio: o vazio é "nada escolhido"). */
  valor: string;
  /** O que a pessoa lê, na lista e no campo depois de escolher. */
  texto: string;
  /** Uma linha de apoio embaixo do texto, só na lista ("Achou caro ou não tem a verba agora"). */
  detalhe?: string;
  /** Um ícone antes do texto, na lista e no campo. */
  icone?: NomeDoIcone;
  /** A opção aparece, mas não pode ser escolhida. */
  desativada?: boolean;
};

export type SelecaoProps = {
  /** As opções, na ordem da lista. */
  opcoes: OpcaoDaSelecao[];
  /** O valor escolhido, controlado por quem usa. '' mostra o marcador (nada escolhido). */
  valor?: string;
  /** O valor do começo, quando quem usa não controla o valor. */
  valorInicial?: string;
  /** Chamado com o valor da opção escolhida. */
  aoMudar?: (valor: string) => void;
  /** O texto do campo antes de escolher. */
  marcador?: string;
  /** `m` (48px, nos formulários) ou `p` (40px, nos filtros e na gaveta). */
  tamanho?: 'm' | 'p';
  /** O campo aparece, mas não abre. */
  desativado?: boolean;
  /** O nome do campo no formulário: a escolha vai junto no envio, como num select. */
  name?: string;
  /** O campo precisa de uma escolha para o formulário ser enviado. */
  required?: boolean;
  /** O id do botão, para o rótulo (o CampoRotulado liga sozinho). */
  id?: string;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
};

/**
 * A seleção: o campo que abre a lista das opções, com a marca na escolhida, o detalhe de cada opção e o teclado inteiro
 * (as setas, o Enter, o Esc e a primeira letra). Feita com o Radix Select. Veja Selecao.md.
 */
export function Selecao({
  opcoes, valor, valorInicial, aoMudar, marcador = 'Escolha', tamanho = 'm', desativado, name, required, id, className, ...aria
}: SelecaoProps) {
  // a lista abre dentro da janela ou da gaveta (o <dialog> nativo fica na camada de cima e cobriria a lista)
  const botao = useRef<HTMLButtonElement>(null);
  const [camada, setCamada] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => setCamada(botao.current?.closest('dialog') ?? null), []);

  return (
    <Radix.Root value={valor} defaultValue={valorInicial} onValueChange={aoMudar} disabled={desativado} name={name} required={required}>
      <Radix.Trigger ref={botao} id={id} className={juntar(estilos.campo, tamanho === 'p' && estilos.p, className)} {...aria}>
        <span className={estilos.valor}>
          <Radix.Value placeholder={<span className={estilos.marcador}>{marcador}</span>} />
        </span>
        <Radix.Icon className={estilos.seta}>
          <Icone nome="chevron-baixo" />
        </Radix.Icon>
      </Radix.Trigger>
      <Radix.Portal container={camada ?? undefined}>
        <Radix.Content className={estilos.lista} position="popper" sideOffset={4} collisionPadding={8}>
          <Radix.ScrollUpButton className={estilos.rolar}>
            <Icone nome="seta-sobe" />
          </Radix.ScrollUpButton>
          <Radix.Viewport className={estilos.opcoes}>
            {opcoes.map((o) => (
              <Radix.Item key={o.valor} value={o.valor} disabled={o.desativada} className={estilos.opcao}>
                {o.icone && <Icone nome={o.icone} className={estilos.icone} />}
                <span className={estilos.textos}>
                  <Radix.ItemText>{o.texto}</Radix.ItemText>
                  {o.detalhe && <span className={estilos.detalhe}>{o.detalhe}</span>}
                </span>
                <Radix.ItemIndicator className={estilos.marca}>
                  <Icone nome="check" />
                </Radix.ItemIndicator>
              </Radix.Item>
            ))}
          </Radix.Viewport>
          <Radix.ScrollDownButton className={estilos.rolar}>
            <Icone nome="seta-desce" />
          </Radix.ScrollDownButton>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
