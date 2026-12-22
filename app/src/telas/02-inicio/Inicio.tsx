import { useState, type CSSProperties, type MouseEvent } from 'react';
import { useSearchParams } from 'react-router';
import { Icone, Selo } from '@heptacore/componentes';
import { Abas, abaDoEndereco } from '../../casca/Abas';
import { EM_BREVE, useAvisar } from '../../casca/AvisoFlutuante';
import { useIr } from '../../casca/navegar';
import { useSessao } from '../../casca/Sessao';
import { FUNIL, GARGALO, LEADS_DO_PAINEL, NUMEROS, ORIGENS, PERIODO, PLACAR, type Numero } from '../../dados/painel';

// Fluxo 2 · Início, o painel do comercial (2-especificacao/flows/02-inicio.md), passos 2.1 a 2.3. Persona: P1.
// Os estados pelo endereço, como no protótipo: ?nome=, ?aba=sem-resposta|andamento e ?estado=vazio.

const ABAS = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'sem-resposta', texto: 'Sem resposta' },
  { valor: 'andamento', texto: 'Em andamento' },
];

function Numeros({ vazio }: { vazio: boolean }) {
  return (
    <section className="painel" aria-labelledby="titulo-numeros">
      <h2 className="visualmente-escondido" id="titulo-numeros">Os números do período</h2>
      <div className="numeros">
        {NUMEROS.map((n: Numero) => (
          <div className="numeros__item" key={n.rotulo}>
            <span className="numeros__rotulo">{n.rotulo}</span>
            <span className="numeros__valor">
              {vazio ? n.vazio : n.valor}
              {!vazio && n.unidade && <small>{n.unidade}</small>}
            </span>
            {vazio ? (
              <span className="numeros__comparacao">Sem dados no período</span>
            ) : (
              <>
                <span className="numeros__comparacao">
                  <span className="numeros__variacao numeros__variacao--sobe">
                    <Icone nome={n.sentido === 'sobe' ? 'seta-sobe' : 'seta-desce'} />
                    {n.variacao}
                  </span>
                  · {n.comparacao}
                </span>
                <span className="numeros__tendencia">
                  <svg className="numeros__linha" viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true">
                    <polyline points={n.tendencia} fill="none" stroke="currentColor" strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                  </svg>
                </span>
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Placar() {
  return (
    <section className="painel" aria-labelledby="titulo-placar">
      <div className="painel__topo">
        <h2 className="painel__titulo" id="titulo-placar">O placar do comercial</h2>
        <span className="painel__detalhe">As faixas de referência do processo de vendas, revistas com 90 dias de dados</span>
      </div>
      <div className="gargalo">
        <span className="gargalo__rotulo">O gargalo agora</span>
        <strong className="gargalo__titulo">{GARGALO.titulo}</strong>
        <p className="gargalo__texto">{GARGALO.texto}</p>
      </div>
      <div className="tabela tabela--leitura">
        <table>
          <thead>
            <tr>
              <th scope="col">Métrica</th>
              <th scope="col" className="tabela__numero">Agora</th>
              <th scope="col" className="tabela__numero">Mínimo</th>
              <th scope="col" className="tabela__numero">Alvo</th>
              <th scope="col">Situação</th>
            </tr>
          </thead>
          <tbody>
            {PLACAR.map((m) => (
              <tr key={m.nome}>
                <td>
                  <span className="tabela__principal">
                    <strong>{m.nome}</strong>
                    <span>{m.conta}</span>
                  </span>
                </td>
                <td className="tabela__numero">
                  <span className="tabela__principal tabela__principal--direita">
                    <strong>{m.agora}</strong>
                    <span>{m.base}</span>
                  </span>
                </td>
                <td className="tabela__numero">{m.minimo}</td>
                <td className="tabela__numero">{m.alvo}</td>
                <td>
                  <Selo tom={m.tom}>{m.situacao}</Selo>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Vazio({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="tabela__vazio">
      <strong>{titulo}</strong>
      <p>{texto}</p>
    </div>
  );
}

export function Inicio() {
  const [busca, setBusca] = useSearchParams();
  const { sessao } = useSessao();
  const ir = useIr();
  const avisar = useAvisar();
  const vazio = busca.get('estado') === 'vazio';
  const nome = sessao?.nome ?? busca.get('nome') ?? 'Victor';
  const [aba, setAba] = useState(() => abaDoEndereco(busca, ABAS.map((a) => a.valor), 'todos'));

  const escolher = (valor: string) => {
    setAba(valor);
    const nova = new URLSearchParams(busca);
    if (valor === 'todos') nova.delete('aba');
    else nova.set('aba', valor);
    setBusca(nova, { replace: true });
  };
  const leads = LEADS_DO_PAINEL.filter((l) => aba === 'todos' || l.grupos.includes(aba));
  const quantidade = (v: string) => LEADS_DO_PAINEL.filter((l) => v === 'todos' || l.grupos.includes(v)).length;
  const paginaDoLead = (e: MouseEvent) => {
    e.preventDefault();
    avisar('A página do lead: ' + EM_BREVE.charAt(0).toLowerCase() + EM_BREVE.slice(1));
  };

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Bom dia, {nome}</h1>
          <p className="pagina__texto">Como o comercial da HeptaCore está nos últimos 30 dias.</p>
        </div>
        <span className="pagina__periodo">
          <Icone nome="calendario" />
          {PERIODO}
        </span>
      </div>

      {/* 2.1.1 · os quatro números do playbook (parte 10) */}
      <Numeros vazio={vazio} />

      {/* 2.1.4 · o placar do comercial: as faixas de meta e o gargalo (processo de vendas, partes 10.3 e 10.4) */}
      {!vazio && <Placar />}

      <div className="pagina__duas">
        {/* 2.1.2 · o funil, das etapas 2 a 7 do playbook */}
        <section className="painel" aria-labelledby="titulo-funil">
          <div className="painel__topo">
            <h2 className="painel__titulo" id="titulo-funil">Funil do período</h2>
            {!vazio && <span className="painel__detalhe">{FUNIL.resumo}</span>}
          </div>
          <div className="painel__corpo">
            {vazio ? (
              <Vazio titulo="O funil começa no primeiro lead" texto="Quando o formulário do site receber o primeiro lead, as etapas aparecem aqui." />
            ) : (
              <ol className="funil">
                {FUNIL.etapas.map((e) => (
                  <li className="funil__etapa" key={e.nome}>
                    <span className="funil__nome">{e.nome}</span>
                    <span className="funil__trilho" aria-hidden="true">
                      <span className="funil__barra" style={{ '--parte': e.parte.toFixed(1) + '%' } as CSSProperties} />
                    </span>
                    <span className="funil__valor">{e.valor}</span>
                    {e.conversao && <span className="funil__conversao">{e.conversao}</span>}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        {/* 2.1.3 · a origem dos leads (parte 11.2 do playbook) */}
        <section className="painel" aria-labelledby="titulo-origem">
          <div className="painel__topo">
            <h2 className="painel__titulo" id="titulo-origem">De onde vieram</h2>
            {!vazio && <span className="painel__detalhe">{ORIGENS.total}</span>}
          </div>
          <div className="painel__corpo">
            {vazio ? (
              <Vazio titulo="Nenhuma origem ainda" texto="A origem de cada lead aparece aqui: Google, IAs, Instagram, LinkedIn, indicação, rede de contatos e BDR." />
            ) : (
              <ul className="barras">
                {ORIGENS.itens.map((o) => (
                  <li className="barras__item" key={o.nome}>
                    <span className="barras__nome">{o.nome}</span>
                    <span className="barras__valor">{o.valor}</span>
                    <span className="barras__parte">{o.parte}</span>
                    <span className="barras__trilho" aria-hidden="true">
                      <span style={{ '--parte': o.barra.toFixed(1) + '%' } as CSSProperties} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* 2.2 · os leads que entraram, com o sem resposta primeiro */}
      <section className="painel" aria-labelledby="titulo-leads">
        <div className="painel__topo">
          <h2 className="painel__titulo" id="titulo-leads">Leads que entraram</h2>
          {!vazio && (
            <>
              <Abas rotulo="Filtrar os leads" escolhida={aba} aoEscolher={escolher} abas={ABAS.map((a) => ({ ...a, quantidade: quantidade(a.valor) }))} />
              <a className="link link--nota" {...ir('/leads')}>Ver todos os leads</a>
            </>
          )}
        </div>
        {vazio ? (
          <Vazio titulo="Nenhum lead ainda" texto="Os leads do formulário do site e da prospecção entram aqui, do mais novo para o mais antigo." />
        ) : (
          <div className="tabela">
            <table>
              <thead>
                <tr>
                  <th scope="col">Lead</th>
                  <th scope="col">Setor</th>
                  <th scope="col" className="tabela__numero">Equipe</th>
                  <th scope="col">Origem</th>
                  <th scope="col">Etapa</th>
                  <th scope="col">Dono</th>
                  <th scope="col">Entrou</th>
                  <th scope="col" className="tabela__numero">Resposta</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  // a linha inteira é clicável: o clique vai para o link do lead
                  <tr key={l.empresa} data-linha="" onClick={(e) => !(e.target as HTMLElement).closest('a, button') && paginaDoLead(e)}>
                    <td>
                      <span className="tabela__principal">
                        <a href="#" onClick={paginaDoLead}>{l.empresa}</a>
                        <span>{l.contato}</span>
                      </span>
                    </td>
                    <td>{l.setor}</td>
                    <td className="tabela__numero">{l.equipe}</td>
                    <td>{l.origem}</td>
                    <td>
                      <Selo tom={l.tom}>{l.etapa}</Selo>
                    </td>
                    <td>
                      <span className="avatar avatar--p" title={l.dono.nome}>{l.dono.ini}</span>
                      <span className="visualmente-escondido"> {l.dono.nome}</span>
                    </td>
                    <td>{l.entrou}</td>
                    <td className="tabela__numero">
                      {l.esperando ? (
                        <span className="tabela__alerta">
                          <Icone nome="relogio" />
                          {l.esperando}
                        </span>
                      ) : (
                        l.resposta
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {leads.length === 0 && <Vazio titulo="Nenhum lead aqui" texto="Quando um lead entrar nesse filtro, ele aparece nesta lista." />}
          </div>
        )}
      </section>
    </main>
  );
}
