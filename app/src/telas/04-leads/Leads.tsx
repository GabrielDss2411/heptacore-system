import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Botao, BotaoTexto, Icone, Selecao, Selo } from '@heptacore/componentes';
import { Abas } from '../../casca/Abas';
import { useLeads } from '../../leads/ProvedorDosLeads';
import { useEstadosDoEndereco } from '../../leads/estadosDoEndereco';
import { ETAPAS, ORIGENS, semAcento, seloDoLead, type LeadVivo } from '../../leads/regras';

// Fluxo 4 · Leads, a lista de todos os leads (2-especificacao/flows/04-leads.md), passos 4.1 a 4.3. Persona: P1.
// A aba, a busca, a origem, o dono e a ordem ficam no endereço, como no protótipo: ?aba=, ?busca=, ?origem=, ?dono=,
// ?ordem=empresa|etapa|entrou&sentido=asc|desc, e ?gaveta= abre o lead. O clique abre a mesma gaveta do funil.

type Visao = 'todos' | 'andamento' | 'ganhos' | 'perdidos';
type Ordem = 'empresa' | 'etapa' | 'entrou';
const VISOES: Record<Visao, (l: LeadVivo) => boolean> = {
  todos: () => true,
  andamento: (l) => !l.perdido && l.etapa !== 'ganho',
  ganhos: (l) => !l.perdido && l.etapa === 'ganho',
  perdidos: (l) => !!l.perdido,
};
const posicao = (l: LeadVivo) => (l.perdido ? ETAPAS.length : ETAPAS.indexOf(l.etapa));
const ORDENS: Record<Ordem, (a: LeadVivo, b: LeadVivo) => number> = {
  empresa: (a, b) => a.empresa.localeCompare(b.empresa, 'pt-BR'),
  etapa: (a, b) => posicao(a) - posicao(b),
  entrou: (a, b) => a.entrouEm.localeCompare(b.entrouEm),
};

export function Leads() {
  const [busca, setBusca] = useSearchParams();
  const { leads: todos, abrirGaveta, abrirNovo } = useLeads();
  useEstadosDoEndereco();
  const leads = busca.get('estado') === 'vazio' ? [] : todos;
  const campoBusca = useRef<HTMLInputElement>(null);

  const visao = (['todos', 'andamento', 'ganhos', 'perdidos'].includes(busca.get('aba') ?? '') ? busca.get('aba') : 'todos') as Visao;
  const texto = busca.get('busca') ?? '';
  const origem = busca.get('origem') ?? '';
  const dono = busca.get('dono') ?? '';
  const ordem = (['empresa', 'etapa', 'entrou'].includes(busca.get('ordem') ?? '') ? busca.get('ordem') : 'entrou') as Ordem;
  const sentido = busca.get('sentido') ?? (ordem !== 'entrou' ? 'asc' : 'desc');
  // a busca digitada fica num estado próprio, para o cursor não pular a cada letra
  const [digitado, setDigitado] = useState(texto);

  const mudar = (pares: Record<string, string>) => {
    const nova = new URLSearchParams(busca);
    for (const [k, v] of Object.entries(pares)) if (v) nova.set(k, v); else nova.delete(k);
    setBusca(nova, { replace: true });
  };

  const termo = semAcento(digitado.trim());
  const passa = (l: LeadVivo) =>
    (!termo || [l.empresa, l.contato, l.cidade, l.setor].some((t) => semAcento(t).includes(termo))) &&
    (!origem || l.origem === origem) &&
    (!dono || l.dono.nome === dono);
  const vistos = leads.filter((l) => VISOES[visao](l) && passa(l)).sort((a, b) => ORDENS[ordem](a, b) * (sentido === 'asc' ? 1 : -1));
  const filtrando = !!(digitado.trim() || origem || dono);
  const naVisao = leads.filter(VISOES[visao]).length;
  const total = filtrando ? `${vistos.length} de ${naVisao} leads` : `${vistos.length} ${vistos.length === 1 ? 'lead' : 'leads'}`;

  const limpar = () => {
    setDigitado('');
    mudar({ busca: '', origem: '', dono: '' });
    campoBusca.current?.focus();
  };
  const ordenar = (nova: Ordem) => {
    const novoSentido = ordem === nova ? (sentido === 'asc' ? 'desc' : 'asc') : nova === 'entrou' ? 'desc' : 'asc';
    mudar({ ordem: nova === 'entrou' ? '' : nova, sentido: novoSentido === (nova !== 'entrou' ? 'asc' : 'desc') ? '' : novoSentido });
  };
  const ariaSort = (o: Ordem) => (o === ordem ? (sentido === 'asc' ? 'ascending' : 'descending') : 'none');

  // o "/" leva para a busca, como no Stripe e no Linear
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === '/' && !(e.target as HTMLElement).closest('input, textarea, select') && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        campoBusca.current?.focus();
      }
    };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, []);

  const Ordenar = ({ o, texto: t }: { o: Ordem; texto: string }) => (
    <th scope="col" aria-sort={ariaSort(o)}>
      <button className="tabela__ordenar" type="button" onClick={() => ordenar(o)}>{t}<Icone nome="chevron-baixo" /></button>
    </th>
  );

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Leads</h1>
          <p className="pagina__texto">Todos os leads da HeptaCore, de todas as etapas e origens. Abra um lead para ver o histórico ou mudar a etapa.</p>
        </div>
        {/* fluxo 10 · o cadastro à mão de um lead */}
        <Botao variante="principal" tamanho="p" icone="mais" onClick={() => abrirNovo()}>Novo lead</Botao>
      </div>
      <section className="painel" aria-labelledby="titulo-lista">
        <div className="painel__topo">
          <h2 className="visualmente-escondido" id="titulo-lista">A lista dos leads</h2>
          {/* 4.1.2 · as visões: a quantidade de cada aba já conta com a busca e os filtros */}
          {leads.length > 0 && (
            <Abas rotulo="Os leads por situação" escolhida={visao} aoEscolher={(v) => mudar({ aba: v === 'todos' ? '' : v })}
              abas={(['todos', 'andamento', 'ganhos', 'perdidos'] as Visao[]).map((v) => ({
                valor: v, texto: { todos: 'Todos', andamento: 'Em andamento', ganhos: 'Ganhos', perdidos: 'Perdidos' }[v], quantidade: leads.filter((l) => VISOES[v](l) && passa(l)).length,
              }))} />
          )}
        </div>
        {leads.length === 0 ? (
          <div className="tabela__vazio"><strong>Nenhum lead ainda</strong><p>Os leads do formulário do site, da prospecção do BDR e das indicações entram aqui.</p><Botao tamanho="p" icone="mais" onClick={() => abrirNovo()}>Cadastrar um lead</Botao></div>
        ) : (
          <>
            {/* 4.2 · a busca e os filtros */}
            <div className="filtros">
              <label className="filtros__busca">
                <Icone nome="busca" />
                <span className="visualmente-escondido">Buscar leads</span>
                <input ref={campoBusca} className="campo__entrada campo__entrada--p" type="search" placeholder="Buscar por empresa, contato ou cidade" autoComplete="off" aria-keyshortcuts="/"
                  value={digitado} onChange={(e) => { setDigitado(e.target.value); mudar({ busca: e.target.value }); }} />
              </label>
              {/* "todas" e "todos" são a opção sem filtro: a Selecao não aceita o valor vazio */}
              <Selecao aria-label="Origem" tamanho="p" valor={origem || 'todas'} aoMudar={(v) => mudar({ origem: v === 'todas' ? '' : v })}
                opcoes={[{ valor: 'todas', texto: 'Todas as origens' }, ...ORIGENS.map((o) => ({ valor: o, texto: o }))]} />
              <Selecao aria-label="Dono" tamanho="p" valor={dono || 'todos'} aoMudar={(v) => mudar({ dono: v === 'todos' ? '' : v })}
                opcoes={[{ valor: 'todos', texto: 'Todos os donos' }, { valor: 'Victor', texto: 'Victor' }, { valor: 'Gabriel', texto: 'Gabriel' }]} />
              {filtrando && <BotaoTexto className="filtros__limpar" onClick={limpar}>Limpar filtros</BotaoTexto>}
              <span className="filtros__total" aria-live="polite">{total}</span>
            </div>
            {/* 4.1.1 · a lista, do lead mais novo para o mais antigo */}
            <div className="tabela">
              <table>
                <thead>
                  <tr>
                    <Ordenar o="empresa" texto="Lead" />
                    <Ordenar o="etapa" texto="Etapa" />
                    <th scope="col">Origem</th>
                    <th scope="col">Dono</th>
                    <Ordenar o="entrou" texto="Entrou" />
                    <th scope="col">Última atividade</th>
                  </tr>
                </thead>
                <tbody>
                  {vistos.map((l) => {
                    const selo = seloDoLead(l);
                    return (
                      <tr key={l.id} data-linha="" className={l.novo ? 'linha--nova' : undefined} onClick={(e) => !(e.target as HTMLElement).closest('a, button') && abrirGaveta(l.id)}>
                        <td><span className="tabela__principal"><a href="#" data-abrir-lead={l.id} onClick={(e) => { e.preventDefault(); abrirGaveta(l.id); }}>{l.empresa}</a><span>{[l.contato, l.setor].filter(Boolean).join(' · ')}</span></span></td>
                        <td><Selo tom={selo.tom}>{selo.texto}</Selo></td>
                        <td>{l.origem}</td>
                        <td><span className="avatar avatar--p" role="img" title={l.dono.nome} aria-label={'Dono: ' + l.dono.nome}>{l.dono.ini}</span></td>
                        <td>{l.entrou}</td>
                        <td>{l.ultima}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {vistos.length === 0 && (
                <div className="tabela__vazio">
                  <strong>{filtrando ? 'Nenhum lead com esses filtros' : 'Nenhum lead nesta aba'}</strong>
                  <p>{filtrando ? 'Tente outra busca, ou limpe os filtros para ver todos.' : 'Quando um lead chegar a esta etapa, ele aparece aqui.'}</p>
                  {filtrando && <Botao tamanho="p" onClick={limpar}>Limpar filtros</Botao>}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
