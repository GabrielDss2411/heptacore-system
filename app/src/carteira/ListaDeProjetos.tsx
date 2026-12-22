import type { MouseEvent } from 'react';
import { useSearchParams } from 'react-router';
import { Selecao, Selo } from '@heptacore/componentes';
import { Abas } from '../casca/Abas';
import { Hepta, Numeros } from './partes';
import { comDia, situacaoDoProjeto } from './regras';
import type { Cliente, Projeto } from '../dados/tipos';
import { dataCurta, dataDe } from '../leads/regras';

// A lista dos projetos (8.1, 12.3 e 13.1): os números, as abas Em andamento, No ar e Todos, os filtros do tipo e do
// responsável e a tabela, com a etapa nas seis peças do Método Hepta e o prazo com a situação. É a mesma em Operações ›
// Projetos (os internos) e na aba Projetos do cliente (os dele); muda o que abre no clique e se a coluna do cliente aparece.

type Visao = 'andamento' | 'noar' | 'todos';
export const VISOES: Record<Visao, (x: Projeto) => boolean> = { andamento: (x) => x.fase < 5, noar: (x) => x.fase >= 5, todos: () => true };
const TIPOS = ['Site', 'Funil', 'Sistema', 'Automação', 'IA'];

type Props = {
  projetos: Projeto[];
  /** Os clientes, para o nome da empresa embaixo do projeto. Sem eles (os internos), a linha mostra só o tipo. */
  clientes?: Cliente[];
  /** O link do nome do projeto: o href, o clique e o data-abrir-ficha, quando abre a ficha. */
  link: (x: Projeto) => { href: string; onClick: (e: MouseEvent<HTMLElement>) => void; 'data-abrir-ficha'?: string };
  /** A chave do endereço que guarda a aba (?aba= na página Projetos; ?projetos= dentro do cliente, onde ?aba= é a do cliente). */
  chaveAba?: string;
  /** O vazio sem nenhum projeto. */
  vazio: { titulo: string; texto: string };
  /** O título escondido dos números ("Os números dos projetos"). */
  tituloNumeros?: string;
  /** Mostra os filtros do tipo e do responsável (a lista curta do cliente não precisa). */
  filtros?: boolean;
  /** Dentro de outro painel (a aba Projetos do cliente): sem os números e sem a moldura do painel. */
  embutida?: boolean;
};

export function ListaDeProjetos({ projetos, clientes, link, chaveAba = 'aba', vazio, tituloNumeros = 'Os números dos projetos', filtros = true, embutida = false }: Props) {
  const [busca, setBusca] = useSearchParams();
  const cliente = Object.fromEntries((clientes ?? []).map((c) => [c.id, c]));
  const visao = (Object.keys(VISOES).includes(busca.get(chaveAba) ?? '') ? busca.get(chaveAba) : 'andamento') as Visao;
  const tipo = filtros ? busca.get('tipo') ?? '' : '';
  const resp = filtros ? busca.get('resp') ?? '' : '';
  const mudar = (pares: Record<string, string>) => {
    const nova = new URLSearchParams(busca);
    for (const [k, v] of Object.entries(pares)) if (v) nova.set(k, v); else nova.delete(k);
    setBusca(nova, { replace: true });
  };

  const passa = (x: Projeto) => (!tipo || x.tipo === tipo) && (!resp || x.resp.nome === resp);
  const vistos = projetos.filter((x) => VISOES[visao](x) && passa(x)).sort(
    (a, b) => Number(a.fase >= 5) - Number(b.fase >= 5) || (a.fase >= 5 ? b.noAr!.localeCompare(a.noAr!) : a.prazo.localeCompare(b.prazo)),
  );
  const filtrando = !!(tipo || resp);
  const naVisao = projetos.filter(VISOES[visao]).length;
  const andamento = projetos.filter(VISOES.andamento);
  const atrasados = andamento.filter((x) => situacaoDoProjeto(x).atrasado);
  const proxima = andamento.filter((x) => !situacaoDoProjeto(x).atrasado).sort((a, b) => a.prazo.localeCompare(b.prazo))[0];
  const deQuem = (x: Projeto) => (x.cliente && cliente[x.cliente] ? `${cliente[x.cliente].empresa} · ${x.tipo}` : x.tipo);

  return (
    <>
      {projetos.length > 0 && !embutida && (
        <Numeros titulo={tituloNumeros} itens={[
          { rotulo: 'Em andamento', valor: andamento.length, detalhe: `${andamento.filter((p) => p.espera).length} esperando o cliente` },
          { rotulo: 'Atrasados', valor: atrasados.length, detalhe: atrasados.length ? atrasados.map((p) => p.nome).join(', ') : 'Todos no prazo' },
          { rotulo: 'Próxima entrega', valor: proxima ? dataCurta(dataDe(proxima.prazo)) : '—', detalhe: proxima ? `${proxima.nome}${proxima.cliente && cliente[proxima.cliente] ? ' · ' + cliente[proxima.cliente].empresa : ''}` : 'Nenhuma entrega marcada' },
          { rotulo: 'No ar', valor: projetos.filter(VISOES.noar).length, detalhe: 'Em acompanhamento, com a medição do resultado' },
        ]} />
      )}
      <section className={embutida ? 'lista-de-projetos' : 'painel'} aria-labelledby="titulo-projetos">
        <div className={embutida ? 'lista-de-projetos__topo' : 'painel__topo'}>
          <h2 className="visualmente-escondido" id="titulo-projetos">A lista dos projetos</h2>
          {projetos.length > 0 && (
            <Abas rotulo="Os projetos por situação" escolhida={visao} aoEscolher={(v) => mudar({ [chaveAba]: v === 'andamento' ? '' : v })}
              abas={(['andamento', 'noar', 'todos'] as Visao[]).map((v) => ({ valor: v, texto: { andamento: 'Em andamento', noar: 'No ar', todos: 'Todos' }[v], quantidade: projetos.filter((p) => VISOES[v](p) && passa(p)).length }))} />
          )}
        </div>
        {projetos.length === 0 ? (
          <div className="tabela__vazio"><strong>{vazio.titulo}</strong><p>{vazio.texto}</p></div>
        ) : (
          <>
            {filtros && (
              <div className="filtros">
                {/* "todos" é a opção sem filtro: a Selecao não aceita o valor vazio */}
                <Selecao aria-label="Tipo" tamanho="p" valor={tipo || 'todos'} aoMudar={(v) => mudar({ tipo: v === 'todos' ? '' : v })}
                  opcoes={[{ valor: 'todos', texto: 'Todos os tipos' }, ...TIPOS.map((t) => ({ valor: t, texto: t }))]} />
                <Selecao aria-label="Responsável" tamanho="p" valor={resp || 'todos'} aoMudar={(v) => mudar({ resp: v === 'todos' ? '' : v })}
                  opcoes={[{ valor: 'todos', texto: 'Todos os responsáveis' }, { valor: 'Gabriel', texto: 'Gabriel' }, { valor: 'Victor', texto: 'Victor' }]} />
                <span className="filtros__total" aria-live="polite">
                  {filtrando ? `${vistos.length} de ${naVisao} projetos` : `${vistos.length} ${vistos.length === 1 ? 'projeto' : 'projetos'}`}
                </span>
              </div>
            )}
            <div className="tabela">
              <table>
                <thead>
                  <tr><th scope="col">Projeto</th><th scope="col">Etapa</th><th scope="col">Prazo</th><th scope="col">Responsável</th></tr>
                </thead>
                <tbody>
                  {vistos.map((p) => {
                    const s = situacaoDoProjeto(p);
                    const l = link(p);
                    return (
                      <tr key={p.id} data-linha="" onClick={(e) => !(e.target as HTMLElement).closest('a, button') && l.onClick(e)}>
                        <td><span className="tabela__principal"><a {...l}>{p.nome}</a><span>{deQuem(p)}</span></span></td>
                        <td><Hepta projeto={p} /></td>
                        <td><span className="tabela__principal"><strong>{p.fase >= 5 ? 'Acompanhamento' : comDia(dataDe(p.prazo))}</strong><span><Selo tom={s.tom}>{s.nome}</Selo></span></span></td>
                        <td><span className="avatar avatar--p" role="img" title={p.resp.nome} aria-label={'Responsável: ' + p.resp.nome}>{p.resp.ini}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {vistos.length === 0 && (
                <div className="tabela__vazio">
                  <strong>{filtrando ? 'Nenhum projeto com esses filtros' : 'Nenhum projeto nesta aba'}</strong>
                  <p>{filtrando ? 'Troque o tipo ou o responsável para ver os outros projetos.' : 'Quando um projeto chegar aqui, ele aparece na lista.'}</p>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </>
  );
}
