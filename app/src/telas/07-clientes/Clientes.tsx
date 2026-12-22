import { useEffect } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { Selo } from '@heptacore/componentes';
import { Abas } from '../../casca/Abas';
import { useIr } from '../../casca/navegar';
import { useCarteira } from '../../carteira/ProvedorDaCarteira';
import { Numeros } from '../../carteira/partes';
import { FASES, comDia, diaDoCliente, milSempre, saude, situacaoDoProjeto } from '../../carteira/regras';
import type { Cliente } from '../../dados/tipos';
import { dataDe, reais } from '../../leads/regras';

// Fluxo 7.1 · Clientes, a carteira (2-especificacao/flows/07-clientes.md). Persona: P1.
// Em que ponto dos primeiros 90 dias cada cliente está, a saúde (playbook 7.2) e o próximo passo do CS. O clique abre a
// página do cliente (7.2). Os estados pelo endereço: ?aba=atencao|inicio|ativo|expansao e ?estado=vazio; o endereço antigo
// da ficha (?ficha=id) leva para a página do cliente.

type Visao = 'todos' | 'atencao' | 'inicio' | 'ativo' | 'expansao';
const VISOES: Record<Visao, (c: Cliente) => boolean> = {
  todos: () => true,
  atencao: (c) => saude(c).ligar,
  inicio: (c) => c.fase === 'inicio',
  ativo: (c) => c.fase === 'ativo',
  expansao: (c) => c.fase === 'expansao',
};
const NOMES: Record<Visao, string> = { todos: 'Todos', atencao: 'Pedem uma ligação', inicio: 'Em início', ativo: 'Ativos', expansao: 'Expansão' };

export function Clientes() {
  const [busca, setBusca] = useSearchParams();
  const ir = useIr();
  const { clientes: todos, projetos: todosP } = useCarteira();
  const vazio = busca.get('estado') === 'vazio';
  const clientes = vazio ? [] : todos;
  const projetos = vazio ? [] : todosP;
  const visao = (Object.keys(VISOES).includes(busca.get('aba') ?? '') ? busca.get('aba') : 'todos') as Visao;
  useEffect(() => { document.title = 'Clientes · HeptaCore'; }, []);
  if (busca.get('ficha')) return <Navigate to={'/clientes/' + encodeURIComponent(busca.get('ficha')!)} replace />;

  const escolher = (v: string) => {
    const nova = new URLSearchParams(busca);
    if (v === 'todos') nova.delete('aba'); else nova.set('aba', v);
    setBusca(nova, { replace: true });
  };
  // quem pede uma ligação vem primeiro; depois, o próximo passo mais perto
  const vistos = clientes.filter(VISOES[visao]).sort((a, b) => Number(saude(b).ligar) - Number(saude(a).ligar) || a.proximo.data.localeCompare(b.proximo.data));
  const ligar = clientes.filter((c) => saude(c).ligar);
  const andamento = projetos.filter((x) => x.fase < 5);

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Clientes</h1>
          <p className="pagina__texto">Do contrato à indicação: em que ponto dos primeiros 90 dias cada cliente está, a saúde e o próximo passo do CS.</p>
        </div>
      </div>
      {/* 7.1.1 · os números da carteira */}
      {clientes.length > 0 && (
        <Numeros
          titulo="Os números dos clientes"
          itens={[
            { rotulo: 'Clientes', valor: clientes.length, detalhe: `${clientes.filter((c) => c.fase === 'inicio').length} nos primeiros 90 dias` },
            { rotulo: 'Pedem uma ligação', valor: ligar.length, detalhe: ligar.length ? ligar.map((c) => c.empresa).join(' e ') : 'Todos saudáveis' },
            { rotulo: 'Contratos', valor: milSempre(clientes.reduce((s, c) => s + c.valor, 0)), detalhe: `Somando os ${clientes.length} contratos` },
            { rotulo: 'Projetos em andamento', valor: andamento.length, detalhe: `${andamento.filter((x) => situacaoDoProjeto(x).atrasado).length} atrasado · ${andamento.filter((x) => x.espera).length} esperando o cliente` },
          ]}
        />
      )}
      <section className="painel" aria-labelledby="titulo-clientes">
        <div className="painel__topo">
          <h2 className="visualmente-escondido" id="titulo-clientes">A lista dos clientes</h2>
          {clientes.length > 0 && (
            <>
              {/* 7.1.2 · as abas */}
              <Abas rotulo="Os clientes por fase" escolhida={visao} aoEscolher={escolher}
                abas={(Object.keys(VISOES) as Visao[]).map((v) => ({ valor: v, texto: NOMES[v], quantidade: clientes.filter(VISOES[v]).length }))} />
              <span className="painel__detalhe">Dois amarelos ou um vermelho pedem uma ligação na mesma semana.</span>
            </>
          )}
        </div>
        {clientes.length === 0 ? (
          <div className="tabela__vazio"><strong>Nenhum cliente ainda</strong><p>O lead ganho no funil vira cliente aqui, com o plano dos primeiros 90 dias.</p></div>
        ) : (
          <div className="tabela">
            <table>
              <thead>
                <tr>
                  <th scope="col">Cliente</th>
                  <th scope="col">Fase</th>
                  <th scope="col">Saúde</th>
                  <th scope="col">Próximo passo</th>
                  <th scope="col" className="tabela__numero">Contrato</th>
                  <th scope="col">CS</th>
                </tr>
              </thead>
              <tbody>
                {vistos.map((c) => {
                  const s = saude(c);
                  const dia = diaDoCliente(c);
                  const link = ir('/clientes/' + c.id);
                  return (
                    <tr key={c.id} data-linha="" onClick={(e) => !(e.target as HTMLElement).closest('a, button') && link.onClick(e)}>
                      <td><span className="tabela__principal"><a {...link}>{c.empresa}</a><span>{c.contato} · {c.setor}</span></span></td>
                      <td><span className="tabela__principal"><strong>{FASES[c.fase]}</strong><span>{dia <= 90 ? `Dia ${dia} de 90` : `Cliente há ${Math.round(dia / 30)} meses`}</span></span></td>
                      <td><Selo tom={s.tom}>{s.nome}</Selo></td>
                      <td>
                        <span className="tabela__passo">
                          {s.ligar ? <strong className="tabela__alerta">Ligar esta semana</strong> : <strong>{comDia(dataDe(c.proximo.data))}</strong>}
                          <span>{c.proximo.texto}</span>
                        </span>
                      </td>
                      <td className="tabela__numero">{reais(c.valor)}</td>
                      <td><span className="avatar avatar--p" role="img" title={c.cs.nome} aria-label={'CS: ' + c.cs.nome}>{c.cs.ini}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {vistos.length === 0 && (
              <div className="tabela__vazio">
                <strong>{visao === 'atencao' ? 'Nenhum cliente pede uma ligação' : 'Nenhum cliente nesta fase'}</strong>
                <p>{visao === 'atencao' ? 'Com dois amarelos ou um vermelho na saúde, o cliente aparece aqui.' : 'Quando um cliente chegar a esta fase, ele aparece aqui.'}</p>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
