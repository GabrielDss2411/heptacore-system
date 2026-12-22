import { Fragment, type ReactNode } from 'react';
import type { Projeto, Registro } from '../dados/tipos';
import { ETAPAS_HEPTA, dois } from './regras';

// As partes que a carteira repete na página do cliente e nas fichas: os dados em pares, os marcos (o plano dos 90 dias,
// as etapas do método, o caminho do contrato), o histórico e as seis peças do Método Hepta.

/** Os dados em pares (o componente "dados" do sistema.css); o par sem valor não aparece. */
export function Dados({ pares }: { pares: [string, ReactNode][] }) {
  return (
    <dl className="dados">
      {pares
        .filter(([, v]) => v)
        .map(([k, v]) => (
          <Fragment key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </Fragment>
        ))}
    </dl>
  );
}

export type Marco = { estado: 'feito' | 'atual' | 'depois'; quando: string; texto: string };

/** Os marcos em linha (o componente "marcos"). `atual` diz o que vai depois da data no marco de agora: "o próximo" ou "agora". */
export function Marcos({ itens, atual = ' · o próximo' }: { itens: Marco[]; atual?: string }) {
  return (
    <ol className="marcos">
      {itens.map((m, i) => (
        <li key={i} className={'marcos__item marcos__item--' + m.estado}>
          <span className="marcos__quando">{m.quando}{m.estado === 'atual' ? atual : ''}</span>
          <span className="marcos__texto">{m.texto}</span>
        </li>
      ))}
    </ol>
  );
}

export function Historico({ itens }: { itens: Registro[] }) {
  return (
    <ol className="historico">
      {itens.map((x, i) => (
        <li key={i}>
          <span>{x.texto}</span>
          <time>{x.quando}</time>
        </li>
      ))}
    </ol>
  );
}

/** As seis peças do Método Hepta, com a etapa do projeto: as feitas cheias, a atual marcada. */
export function Hepta({ projeto: x }: { projeto: Projeto }) {
  return (
    <span className="hepta" role="img" aria-label={`Etapa ${x.fase + 1} de 6: ${ETAPAS_HEPTA[x.fase][0]}`}>
      <span className="hepta__pecas" aria-hidden="true">
        {ETAPAS_HEPTA.map((_, i) => (
          <span key={i} className={'hepta__peca' + (i < x.fase ? ' hepta__peca--feita' : i === x.fase ? ' hepta__peca--atual' : '')} />
        ))}
      </span>
      <span className="hepta__nome"><span className="hepta__numero">{dois(x.fase + 1)}</span> {ETAPAS_HEPTA[x.fase][0]}</span>
    </span>
  );
}

/** Os números em cima de uma página (o componente "numeros"). */
export function Numeros({ titulo, itens }: { titulo: string; itens: { rotulo: string; valor: ReactNode; detalhe: string }[] }) {
  return (
    <section className="painel" aria-labelledby="titulo-numeros">
      <h2 className="visualmente-escondido" id="titulo-numeros">{titulo}</h2>
      <div className="numeros">
        {itens.map((n) => (
          <div className="numeros__item" key={n.rotulo}>
            <span className="numeros__rotulo">{n.rotulo}</span>
            <span className="numeros__valor">{n.valor}</span>
            <span className="numeros__comparacao">{n.detalhe}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
