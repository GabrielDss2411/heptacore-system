import { useState, type CSSProperties, type DragEvent } from 'react';
import { useSearchParams } from 'react-router';
import { Botao, Icone, Selo } from '@heptacore/componentes';
import { Abas, abaDoEndereco } from '../../casca/Abas';
import type { Etapa } from '../../dados/tipos';
import { useLeads } from '../../leads/ProvedorDosLeads';
import { useEstadosDoEndereco } from '../../leads/estadosDoEndereco';
import { NOMES, equipeParaLer, maiuscula, mil, quando, reais, type LeadVivo } from '../../leads/regras';

// Fluxo 3 · Funil, o Kanban do comercial (2-especificacao/flows/03-funil.md), passos 3.1 a 3.5. Persona: P1.
// Arrastar o card muda a etapa (com o mouse; no toque, mover é pela gaveta). As etapas, os donos, a nota de passagem e os
// motivos de perda vêm do comercial:vendas/processo-de-vendas.md (partes 1, 5.5, 6.6 e 9).
// Os estados pelo endereço: ?aba=perdidos, ?estado=vazio, ?gaveta=, ?mover=&lead=, ?arrastar=&para= e ?movido=&para=.

const COLUNAS: { etapa: Etapa; tom: string; dono: string; soma?: boolean }[] = [
  { etapa: 'frio', tom: 'var(--neutro-400)', dono: 'BDR' },
  { etapa: 'conversa', tom: 'var(--azul-300)', dono: 'BDR e SDR' },
  { etapa: 'qualificado', tom: 'var(--azul-400)', dono: 'SDR' },
  { etapa: 'marcado', tom: 'var(--azul-500)', dono: 'SDR passa ao closer' },
  { etapa: 'feito', tom: 'var(--azul-600)', dono: 'Closer' },
  { etapa: 'proposta', tom: 'var(--azul-700)', dono: 'Closer', soma: true },
  { etapa: 'ganho', tom: 'var(--azul-800)', dono: 'Closer', soma: true },
];

function Extra({ l }: { l: LeadVivo }) {
  if (l.etapa === 'conversa' && l.semResposta) return <Selo tom="alerta">Sem resposta há {l.semResposta}</Selo>;
  if (l.etapa === 'marcado' && l.remarcar) return <Selo tom="alerta">Faltou · remarcar</Selo>;
  if (l.etapa === 'marcado' && l.diagnostico) return <><Icone nome="calendario" />{maiuscula(quando(l.diagnostico))}</>;
  if (l.etapa === 'feito' && l.prazo) return <><Icone nome="documento" />{l.prazo}</>;
  if ((l.etapa === 'proposta' || l.etapa === 'ganho') && l.valor) return <span className="kanban__valor">{reais(l.valor)}</span>;
  return null;
}
const temExtra = (l: LeadVivo) =>
  (l.etapa === 'conversa' && !!l.semResposta) || (l.etapa === 'marcado' && (!!l.remarcar || !!l.diagnostico)) ||
  (l.etapa === 'feito' && !!l.prazo) || ((l.etapa === 'proposta' || l.etapa === 'ganho') && !!l.valor);

function Dono({ l }: { l: LeadVivo }) {
  return <span className="avatar avatar--p" role="img" title={l.dono.nome} aria-label={'Dono: ' + l.dono.nome}>{l.dono.ini}</span>;
}

export function Funil() {
  const [busca, setBusca] = useSearchParams();
  const { leads: todos, pedirMover, abrirGaveta, abrirNovo } = useLeads();
  useEstadosDoEndereco();
  const leads = busca.get('estado') === 'vazio' ? [] : todos;
  const [aba, setAba] = useState(() => abaDoEndereco(busca, ['andamento', 'perdidos'], 'andamento'));
  // arrastando: o card que está sendo arrastado e a coluna embaixo dele (?arrastar=&para= mostra esse estado parado)
  const [arrastando, setArrastando] = useState<string | null>(busca.get('arrastar'));
  const [alvo, setAlvo] = useState<string | null>(busca.get('arrastar') ? busca.get('para') : null);

  const escolher = (v: string) => {
    setAba(v);
    const nova = new URLSearchParams(busca);
    if (v === 'andamento') nova.delete('aba'); else nova.set('aba', v);
    setBusca(nova, { replace: true });
  };
  const perdidos = leads.filter((l) => l.perdido);
  const soma = (etapa: Etapa) => mil(leads.filter((l) => !l.perdido && l.etapa === etapa).reduce((s, l) => s + (l.valor || 0), 0));

  const terminar = () => { setArrastando(null); setAlvo(null); };
  const sobre = (destino: string) => (e: DragEvent) => {
    if (!arrastando) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setAlvo(destino);
  };
  const soltar = (destino: string) => (e: DragEvent) => {
    if (!arrastando) return;
    e.preventDefault();
    const id = arrastando;
    terminar();
    pedirMover(id, destino as Etapa | 'perdido');
  };

  return (
    <main className="pagina pagina--larga">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Funil</h1>
          <p className="pagina__texto">Cada lead na etapa em que está, do primeiro contato ao contrato. Arraste o card para outra etapa, ou abra o lead.</p>
        </div>
        {/* fluxo 10 · o cadastro à mão de um lead */}
        <Botao variante="principal" tamanho="p" icone="mais" onClick={() => abrirNovo()}>
          Novo lead
        </Botao>
      </div>
      <div className="pagina__ferramentas">
        <Abas rotulo="Os leads do funil" escolhida={aba} aoEscolher={escolher}
          abas={[{ valor: 'andamento', texto: 'Em andamento', quantidade: leads.length - perdidos.length }, { valor: 'perdidos', texto: 'Perdidos', quantidade: perdidos.length }]} />
        {leads.length > 0 && (
          <p className="pagina__resumo">
            <strong>{soma('proposta')}</strong> em proposta <span aria-hidden="true">·</span> <strong>{soma('ganho')}</strong> ganhos nos últimos 30 dias
          </p>
        )}
      </div>
      <div className="pagina__area">
        {aba === 'andamento' && (
          // 3.1 · o quadro, com as sete etapas do playbook
          <div className={'kanban' + (arrastando ? ' kanban--arrastando' : '')}>
            {COLUNAS.map((c) => {
              const cartoes = leads.filter((l) => !l.perdido && l.etapa === c.etapa);
              return (
                <section key={c.etapa} className={'kanban__coluna' + (alvo === c.etapa ? ' kanban__coluna--alvo' : '')} style={{ '--tom': c.tom } as CSSProperties}
                  aria-labelledby={'coluna-' + c.etapa} onDragOver={sobre(c.etapa)} onDrop={soltar(c.etapa)}>
                  <header className="kanban__topo">
                    <span className="kanban__marca" aria-hidden="true" />
                    <h2 className="kanban__nome" id={'coluna-' + c.etapa}>{NOMES[c.etapa]}</h2>
                    <span className="kanban__quantidade">{cartoes.length}</span>
                    <span className="kanban__dono">{c.dono}{c.soma && <span className="kanban__soma">{soma(c.etapa)}</span>}</span>
                  </header>
                  <div className="kanban__lista">
                    {cartoes.map((l) => (
                      <article key={l.id} draggable className={'kanban__cartao' + (l.novo ? ' kanban__cartao--novo' : '') + (arrastando === l.id ? ' kanban__cartao--arrastando' : '')}
                        onDragStart={(e) => { e.dataTransfer.setData('text/plain', l.id); e.dataTransfer.effectAllowed = 'move'; requestAnimationFrame(() => setArrastando(l.id)); }}
                        onDragEnd={terminar}>
                        <button className="kanban__abrir" type="button" data-abrir-lead={l.id} onClick={() => abrirGaveta(l.id)}>{l.empresa}</button>
                        <span className="kanban__setor">{[l.setor, equipeParaLer(l.equipe)].filter(Boolean).join(' · ')}</span>
                        {temExtra(l) && <span className="kanban__extra"><Extra l={l} /></span>}
                        <span className="kanban__rodape">
                          <span className="kanban__origem">{l.origem}</span>
                          <span className="kanban__tempo">{l.tempo === 'agora' ? 'agora' : <><span className="visualmente-escondido">Nesta etapa há </span>{l.tempo}</>}</span>
                          <Dono l={l} />
                        </span>
                      </article>
                    ))}
                  </div>
                  {cartoes.length === 0 && <p className="kanban__vazio">Nenhum lead nesta etapa.</p>}
                </section>
              );
            })}
            <div className={'kanban__soltar' + (alvo === 'perdido' ? ' kanban__coluna--alvo' : '')} onDragOver={sobre('perdido')} onDrop={soltar('perdido')}>
              <Icone nome="lixeira" />Solte aqui para marcar como perdido
            </div>
          </div>
        )}
        {aba === 'perdidos' && (
          // 3.5 · os perdidos, fora do quadro, com o motivo e a volta para a retomada
          <section className="painel" aria-labelledby="titulo-perdidos">
            <div className="painel__topo">
              <h2 className="painel__titulo" id="titulo-perdidos">Leads perdidos</h2>
              <span className="painel__detalhe">Cada um volta para a retomada 90 dias depois da perda.</span>
            </div>
            <div className="tabela">
              <table>
                <thead>
                  <tr><th scope="col">Lead</th><th scope="col">Parou em</th><th scope="col">Motivo</th><th scope="col">Dono</th><th scope="col">Perdido em</th><th scope="col">Volta em</th></tr>
                </thead>
                <tbody>
                  {perdidos.map((l) => (
                    <tr key={l.id} data-linha="" onClick={(e) => !(e.target as HTMLElement).closest('a, button') && abrirGaveta(l.id)}>
                      <td><span className="tabela__principal"><a href="#" data-abrir-lead={l.id} onClick={(e) => { e.preventDefault(); abrirGaveta(l.id); }}>{l.empresa}</a><span>{l.contato}, {l.cargo}</span></span></td>
                      <td>{NOMES[l.perdido!.etapa as Etapa]}</td>
                      <td><Selo>{l.perdido!.motivo}</Selo></td>
                      <td><Dono l={l} /></td>
                      <td>{l.perdido!.data}</td>
                      <td>{l.perdido!.volta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {perdidos.length === 0 && <div className="tabela__vazio"><strong>Nenhum lead perdido</strong><p>Quando um lead sair do funil, ele aparece aqui, com o motivo.</p></div>}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
