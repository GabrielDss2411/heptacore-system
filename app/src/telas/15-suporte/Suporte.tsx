import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Icone, Selecao } from '@heptacore/componentes';
import { Abas } from '../../casca/Abas';
import { useSessao } from '../../casca/Sessao';
import { useCarteira } from '../../carteira/ProvedorDaCarteira';
import { Numeros } from '../../carteira/partes';
import { focarQuemAbriu } from '../../carteira/Ficha';
import { semAcento } from '../../leads/regras';
import { useSuporte } from '../../suporte/ProvedorDoSuporte';
import { GavetaDoTicket } from '../../suporte/GavetaDoTicket';
import { TabelaDeTickets } from '../../suporte/TabelaDeTickets';
import { MOTIVOS, URGENCIAS, ordemDaFila } from '../../suporte/regras';
import type { SituacaoDoTicket, Ticket } from '../../dados/tipos';

// Fluxo 15 · Operações › Suporte (2-especificacao/flows/15-suporte.md, 15.2 e 15.3): a fila dos tickets de todos os
// clientes, com os urgentes abertos em cima (RN-15.07), as abas pela situação, os filtros e a busca, e o ticket na gaveta,
// onde a equipe muda a situação e a urgência. Os estados pelo endereço: ?aba=andamento|concluidos|todos, ?cliente=,
// ?urgencia=, ?motivo=, ?busca=, ?ticket=TK-0006 e ?estado=vazio.

type Visao = 'abertos' | 'andamento' | 'concluidos' | 'todos';
const VISOES: Record<Visao, [string, (t: Ticket) => boolean]> = {
  abertos: ['Abertos', (t) => t.situacao === 'aberto'],
  andamento: ['Em andamento', (t) => t.situacao === 'andamento'],
  concluidos: ['Concluídos', (t) => t.situacao === 'concluido'],
  todos: ['Todos', () => true],
};

export function Suporte() {
  const [busca, setBusca] = useSearchParams();
  const { sessao } = useSessao();
  const { tickets: todos, mudarSituacao, mudarUrgencia } = useSuporte();
  const { clientes, projetos } = useCarteira();
  const tickets = busca.get('estado') === 'vazio' ? [] : todos;
  const visao = (Object.keys(VISOES).includes(busca.get('aba') ?? '') ? busca.get('aba') : 'abertos') as Visao;
  const cliente = busca.get('cliente') ?? '';
  const urgencia = busca.get('urgencia') ?? '';
  const motivo = busca.get('motivo') ?? '';
  const [digitado, setDigitado] = useState(busca.get('busca') ?? '');
  const [aberto, setAberto] = useState<string | null>(busca.get('ticket'));
  const quem = sessao?.nome ?? 'Victor';
  useEffect(() => { document.title = 'Suporte · Operações · HeptaCore'; }, []);

  const mudar = (pares: Record<string, string>) => {
    const nova = new URLSearchParams(busca);
    for (const [k, v] of Object.entries(pares)) if (v) nova.set(k, v); else nova.delete(k);
    setBusca(nova, { replace: true });
  };
  const termo = semAcento(digitado.trim());
  const passa = (t: Ticket) =>
    (!cliente || t.cliente === cliente) && (!urgencia || t.urgencia === urgencia) && (!motivo || t.motivo === motivo) &&
    (!termo || semAcento(`${t.codigo} ${t.descricao} ${t.area}`).includes(termo));
  const vistos = tickets.filter((t) => VISOES[visao][1](t) && passa(t)).sort(ordemDaFila);
  const filtrando = !!(cliente || urgencia || motivo || termo);
  const abertos = tickets.filter((t) => t.situacao === 'aberto');
  const urgentes = abertos.filter((t) => t.urgencia === 'urgente');
  const t = aberto ? todos.find((x) => x.codigo === aberto) : undefined;
  const fechar = () => { const c = aberto; setAberto(null); mudar({ ticket: '' }); focarQuemAbriu(c); };
  const abrir = (codigo: string) => { setAberto(codigo); mudar({ ticket: codigo }); };

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Suporte</h1>
          <p className="pagina__texto">Os pedidos dos clientes com implementação contínua: cada ticket com o código, a urgência, a área do sistema e as fotos.</p>
        </div>
      </div>
      {/* 15.2.1 · os números do suporte */}
      {tickets.length > 0 && (
        <Numeros titulo="Os números do suporte" itens={[
          { rotulo: 'Abertos', valor: abertos.length, detalhe: abertos.length ? 'Esperando a equipe começar' : 'Nenhum esperando' },
          { rotulo: 'Urgentes abertos', valor: urgentes.length, detalhe: urgentes.length ? urgentes.map((x) => x.codigo).join(', ') : 'Nenhum urgente' },
          { rotulo: 'Em andamento', valor: tickets.filter((x) => x.situacao === 'andamento').length, detalhe: 'Com alguém da equipe' },
          { rotulo: 'Concluídos', valor: tickets.filter((x) => x.situacao === 'concluido').length, detalhe: 'Desde o começo do suporte' },
        ]} />
      )}
      <section className="painel" aria-labelledby="titulo-tickets">
        <div className="painel__topo">
          <h2 className="visualmente-escondido" id="titulo-tickets">A fila dos tickets</h2>
          {tickets.length > 0 && (
            <Abas rotulo="Os tickets por situação" escolhida={visao} aoEscolher={(v) => mudar({ aba: v === 'abertos' ? '' : v })}
              abas={(Object.keys(VISOES) as Visao[]).map((v) => ({ valor: v, texto: VISOES[v][0], quantidade: tickets.filter((x) => VISOES[v][1](x) && passa(x)).length }))} />
          )}
        </div>
        {tickets.length === 0 ? (
          <div className="tabela__vazio"><strong>Nenhum ticket ainda</strong><p>Quando um cliente pedir algo pelo portal, o ticket aparece aqui, com o código e a urgência.</p></div>
        ) : (
          <>
            {/* 15.2.3 · os filtros e a busca */}
            <div className="filtros">
              <label className="filtros__busca">
                <Icone nome="busca" />
                <span className="visualmente-escondido">Buscar tickets</span>
                <input className="campo__entrada campo__entrada--p" type="search" placeholder="Buscar pelo código ou pelo texto" autoComplete="off"
                  value={digitado} onChange={(e) => { setDigitado(e.target.value); mudar({ busca: e.target.value }); }} />
              </label>
              <Selecao aria-label="Cliente" tamanho="p" valor={cliente || 'todos'} aoMudar={(v) => mudar({ cliente: v === 'todos' ? '' : v })}
                opcoes={[{ valor: 'todos', texto: 'Todos os clientes' }, ...clientes.map((c) => ({ valor: c.id, texto: c.empresa }))]} />
              <Selecao aria-label="Urgência" tamanho="p" valor={urgencia || 'todas'} aoMudar={(v) => mudar({ urgencia: v === 'todas' ? '' : v })}
                opcoes={[{ valor: 'todas', texto: 'Todas as urgências' }, ...Object.entries(URGENCIAS).map(([v, u]) => ({ valor: v, texto: u.nome }))]} />
              <Selecao aria-label="Motivo" tamanho="p" valor={motivo || 'todos'} aoMudar={(v) => mudar({ motivo: v === 'todos' ? '' : v })}
                opcoes={[{ valor: 'todos', texto: 'Todos os motivos' }, ...Object.entries(MOTIVOS).map(([v, m]) => ({ valor: v, texto: m.nome }))]} />
              <span className="filtros__total" aria-live="polite">
                {filtrando ? `${vistos.length} de ${tickets.filter(VISOES[visao][1]).length} tickets` : `${vistos.length} ${vistos.length === 1 ? 'ticket' : 'tickets'}`}
              </span>
            </div>
            <TabelaDeTickets tickets={vistos} projetos={projetos} clientes={clientes} mostrarCliente abrir={abrir} />
            {vistos.length === 0 && (
              <div className="tabela__vazio">
                <strong>{filtrando ? 'Nenhum ticket com esses filtros' : visao === 'abertos' ? 'Nenhum ticket aberto' : 'Nenhum ticket nesta aba'}</strong>
                <p>{filtrando ? 'Troque o cliente, a urgência ou o motivo, ou limpe a busca.' : 'Quando um cliente pedir algo, aparece aqui.'}</p>
              </div>
            )}
          </>
        )}
      </section>

      {/* 15.3 · o ticket aberto, com a situação e a urgência */}
      <GavetaDoTicket ticket={t} projeto={projetos.find((p) => p.id === t?.projeto)} cliente={clientes.find((c) => c.id === t?.cliente)} editavel aoFechar={fechar}
        aoMudarSituacao={(s: SituacaoDoTicket) => t && mudarSituacao(t.codigo, s, quem)} aoMudarUrgencia={(u) => t && mudarUrgencia(t.codigo, u, quem)} />
    </main>
  );
}
