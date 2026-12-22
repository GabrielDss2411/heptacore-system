import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { BarraDeParte, Botao, BotaoIcone, GraficoBarras, Icone, MenuSuspenso, Selo } from '@heptacore/componentes';
import { Abas } from '../../casca/Abas';
import { Dialogo } from '../../casca/Dialogo';
import { useAvisar } from '../../casca/AvisoFlutuante';
import { useCarteira } from '../../carteira/ProvedorDaCarteira';
import { HOJE_ISO } from '../../carteira/regras';
import { LANCAMENTOS } from '../../dados/financeiro';
import {
  MES_ATUAL, PRIMEIRO_MES, brl, comSinal, dataCurtaIso, lancamentosDosContratos, mesCurto, mesDe, mesPorExtenso, mesValido, milCurto, nomeDoMes,
  proximaOcorrencia, proximos30Dias, resultado, saidasPorCategoria, situacao, somarMeses, somasDoMes, ultimosMeses, valorDoTexto,
  type Lancamento,
} from '../../financeiro/regras';
import { GavetaLancamento, type Rascunho } from './GavetaLancamento';

// Fluxo 11 · Financeiro (2-especificacao/flows/11-financeiro.md): o mês em três números, as entradas e as saídas dos
// últimos 6 meses, para onde foi o dinheiro, os próximos 30 dias e os lançamentos do mês. Regime de caixa (RN-11.01):
// só o pago conta no mês. As parcelas dos contratos entram sozinhas (RN-11.06). Os estados pelo endereço: ?mes=AAAA-MM,
// ?aba=entradas|saidas, ?novo=1, ?verificar=1, ?lancamento=id, ?apagar=id e ?estado=vazio.

type Aba = 'todos' | 'entradas' | 'saidas';
const ABAS: Record<Aba, (l: Lancamento) => boolean> = { todos: () => true, entradas: (l) => l.tipo === 'entrada', saidas: (l) => l.tipo === 'saida' };
const quantos = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export function Financeiro() {
  const [busca, setBusca] = useSearchParams();
  const navigate = useNavigate();
  const avisar = useAvisar();
  const { contratos, clientes } = useCarteira();
  const vazio = busca.get('estado') === 'vazio';
  const [proprios, setProprios] = useState<Lancamento[]>(() => (vazio ? [] : LANCAMENTOS));
  const todos = useMemo(() => [...(vazio ? [] : lancamentosDosContratos(contratos)), ...proprios], [contratos, proprios, vazio]);

  const mes = mesValido(busca.get('mes')) ? busca.get('mes')! : MES_ATUAL;
  const aba = (Object.keys(ABAS).includes(busca.get('aba') ?? '') ? busca.get('aba') : 'todos') as Aba;
  const [gaveta, setGaveta] = useState<{ id?: string; verificar?: boolean } | null>(null);
  const [apagando, setApagando] = useState<Lancamento | null>(null);
  const feito = useRef(false);

  const mudar = (mudancas: Record<string, string | null>) => {
    const nova = new URLSearchParams(busca);
    Object.entries(mudancas).forEach(([k, v]) => (v === null ? nova.delete(k) : nova.set(k, v)));
    setBusca(nova, { replace: true });
  };
  const irParaMes = (m: string) => mudar({ mes: m === MES_ATUAL ? null : m });

  useEffect(() => {
    document.title = 'Financeiro · HeptaCore';
    if (feito.current) return;
    feito.current = true;
    if (busca.get('novo') === '1') setGaveta({ verificar: busca.get('verificar') === '1' });
    const existe = (id: string | null) => (id ? todos.find((l) => l.id === id) : undefined);
    if (existe(busca.get('lancamento'))) setGaveta({ id: busca.get('lancamento')! });
    const apagar = existe(busca.get('apagar'));
    if (apagar && !apagar.contrato) setApagando(apagar);
  }, []);

  // 11.1.1 · os números do mês e a comparação com o mês anterior (RN-11.02)
  const agora = somasDoMes(todos, mes);
  const antes = somasDoMes(todos, somarMeses(mes, -1));
  const temAntes = mes > PRIMEIRO_MES;
  const diferenca = (atual: number, anterior: number, maisEBom: boolean) => {
    if (!temAntes) return <span>Primeiro mês com lançamentos</span>;
    const d = Math.round((atual - anterior) * 100) / 100;
    if (!d) return <span>Igual a {nomeDoMes(somarMeses(mes, -1))}</span>;
    return (
      <>
        <span className={'numeros__variacao' + ((d > 0) === maisEBom ? ' numeros__variacao--sobe' : '')}>
          <Icone nome={d > 0 ? 'seta-sobe' : 'seta-desce'} />{brl(Math.abs(d))}
        </span>
        <span>{d > 0 ? 'a mais' : 'a menos'} que em {nomeDoMes(somarMeses(mes, -1))}</span>
      </>
    );
  };

  // 11.1.1 e 11.1.2 · o gráfico dos 6 meses (RN-11.09)
  const meses = ultimosMeses();
  const grupos = meses.map((m) => {
    const s = somasDoMes(todos, m);
    return { rotulo: mesCurto(m), nome: mesPorExtenso(m), valores: [s.entradas, s.saidas], extra: { rotulo: 'Resultado', valor: resultado(s.resultado), alerta: s.resultado < 0 } };
  });
  const categorias = saidasPorCategoria(todos, mes);
  const proximos = proximos30Dias(todos);
  const aReceber = proximos.filter((l) => l.tipo === 'entrada').reduce((s, l) => s + l.valor, 0);
  const aPagar = proximos.filter((l) => l.tipo === 'saida').reduce((s, l) => s + l.valor, 0);

  // 11.3.1 · os lançamentos do mês, do mais novo para o mais antigo
  const doMes = todos.filter((l) => mesDe(l.data) === mes).sort((a, b) => b.data.localeCompare(a.data) || a.descricao.localeCompare(b.descricao));
  const vistos = doMes.filter(ABAS[aba]);

  // 11.2.3 e 11.3.2 · lançar e salvar
  const aberto = gaveta?.id ? todos.find((l) => l.id === gaveta.id) : undefined;
  const fecharGaveta = () => {
    const id = gaveta?.id;
    setGaveta(null);
    mudar({ novo: null, verificar: null, lancamento: null });
    setTimeout(() => (id ? document.querySelector<HTMLElement>(`[data-abrir-lancamento="${id}"]`) : document.getElementById('novo-lancamento'))?.focus());
  };
  const salvar = (r: Rascunho) => {
    const base = { tipo: r.tipo, valor: valorDoTexto(r.valor), descricao: r.descricao, categoria: r.categoria, data: r.data, pago: r.pago, cliente: r.tipo === 'entrada' && r.cliente ? r.cliente : undefined };
    if (aberto) {
      setProprios((ls) => ls.map((l) => (l.id === aberto.id ? { ...l, ...base, serie: r.repete ? l.serie ?? 'serie-' + l.id : undefined } : l)));
      avisar(`${r.tipo === 'entrada' ? 'Entrada' : 'Saída'} salva.`);
    } else {
      const id = 'lancamento-' + Date.now();
      setProprios((ls) => [{ id, ...base, serie: r.repete ? 'serie-' + id : undefined }, ...ls]);
      const outroMes = mesDe(r.data) !== mes;
      avisar(
        `${r.tipo === 'entrada' ? 'Entrada' : 'Saída'} de ${brl(base.valor)} lançada em ${r.categoria}${outroMes ? `, em ${nomeDoMes(mesDe(r.data))}` : ''}.`,
        false,
        outroMes && mesValido(mesDe(r.data)) ? { texto: 'Ver ' + nomeDoMes(mesDe(r.data)), fazer: () => irParaMes(mesDe(r.data)) } : undefined,
      );
    }
    fecharGaveta();
  };

  // 11.3.3 · marcar como pago, com a próxima ocorrência do que se repete (RN-11.07)
  const marcarPago = (l: Lancamento) => {
    setProprios((ls) => {
      const pago = ls.map((x) => (x.id === l.id ? { ...x, pago: true, data: HOJE_ISO } : x));
      if (!l.serie) return pago;
      const proxima = proximaOcorrencia(l);
      return pago.some((x) => x.serie === l.serie && x.data === proxima.data) ? pago : [...pago, proxima];
    });
    avisar(`${l.descricao} marcado como pago hoje.${l.serie ? ` O de ${nomeDoMes(mesDe(proximaOcorrencia(l).data))} já está previsto.` : ''}`);
  };

  // 11.3.4 · apagar, com o desfazer (RN-11.12)
  const apagar = (e: FormEvent, proximas: boolean) => {
    e.preventDefault();
    const l = apagando!;
    let tirados: Lancamento[] = [];
    setProprios((ls) => {
      tirados = ls.filter((x) => x.id === l.id || (proximas && !!l.serie && x.serie === l.serie && x.data > l.data));
      return ls.filter((x) => !tirados.includes(x));
    });
    setApagando(null);
    mudar({ apagar: null });
    avisar(`${l.tipo === 'entrada' ? 'Entrada' : 'Saída'} de ${brl(l.valor)} apagada.`, false, { texto: 'Desfazer', fazer: () => setProprios((ls) => [...tirados, ...ls]) });
  };

  return (
    <main className="pagina financeiro">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Financeiro</h1>
          <p className="pagina__texto">Quanto entrou, quanto saiu e quanto sobrou no mês. Só o que já foi pago conta no resultado.</p>
        </div>
        <div className="financeiro__acoes">
          {/* 11.1.3 · o seletor do mês (RN-11.11) */}
          <div className="financeiro__mes" role="group" aria-label="O mês">
            <BotaoIcone icone="chevron-esquerda" rotulo={'Ver ' + nomeDoMes(somarMeses(mes, -1))} disabled={mes <= PRIMEIRO_MES} onClick={() => irParaMes(somarMeses(mes, -1))} />
            <span className="financeiro__mes-nome" aria-live="polite">{mesPorExtenso(mes)}</span>
            <BotaoIcone icone="chevron-direita" rotulo={mes >= MES_ATUAL ? 'O próximo mês ainda não começou' : 'Ver ' + nomeDoMes(somarMeses(mes, 1))} disabled={mes >= MES_ATUAL} onClick={() => irParaMes(somarMeses(mes, 1))} />
          </div>
          <Botao variante="principal" tamanho="p" icone="mais" id="novo-lancamento" onClick={() => setGaveta({})}>Novo lançamento</Botao>
        </div>
      </div>

      {todos.length === 0 ? (
        // 11.1.1.2 · o primeiro uso
        <section className="painel">
          <div className="tabela__vazio">
            <strong>Nenhum lançamento ainda</strong>
            <p>As parcelas dos contratos entram sozinhas. Lance as outras entradas e as saídas para ver o resultado do mês.</p>
            <Botao tamanho="p" onClick={() => setGaveta({})}>Lançar a primeira saída</Botao>
          </div>
        </section>
      ) : (
        <>
          {/* 11.1.1 · os três números (RN-11.02) */}
          <section className="painel" aria-labelledby="titulo-numeros">
            <h2 className="visualmente-escondido" id="titulo-numeros">Os números de {nomeDoMes(mes)}</h2>
            <div className="numeros financeiro__numeros">
              <div className="numeros__item">
                <span className="numeros__rotulo">Entradas</span>
                <span className="numeros__valor">{brl(agora.entradas)}</span>
                <span className="numeros__comparacao">{diferenca(agora.entradas, antes.entradas, true)}</span>
              </div>
              <div className="numeros__item">
                <span className="numeros__rotulo">Saídas</span>
                <span className="numeros__valor">{brl(agora.saidas)}</span>
                <span className="numeros__comparacao">{diferenca(agora.saidas, antes.saidas, false)}</span>
              </div>
              <div className="numeros__item">
                <span className="numeros__rotulo">Resultado</span>
                <span className={'numeros__valor' + (agora.resultado < 0 ? ' financeiro__negativo' : '')}>{resultado(agora.resultado)}</span>
                <span className="numeros__comparacao">{diferenca(agora.resultado, antes.resultado, true)}</span>
              </div>
            </div>
          </section>

          <div className="financeiro__graficos">
            {/* 11.1.1 e 11.1.2 · as entradas e as saídas dos 6 meses */}
            <section className="painel" aria-labelledby="titulo-meses">
              <div className="painel__topo">
                <h2 className="painel__titulo" id="titulo-meses">Entradas e saídas</h2>
                <span className="painel__detalhe">Os últimos 6 meses. Clique num mês para abrir</span>
              </div>
              <div className="painel__corpo">
                <GraficoBarras titulo="Entradas e saídas dos últimos 6 meses" series={[{ nome: 'Entradas', tom: 'destaque' }, { nome: 'Saídas', tom: 'neutro' }]}
                  grupos={grupos} formatar={brl} formatarEixo={milCurto} escolhido={meses.indexOf(mes)} aoEscolher={(i) => irParaMes(meses[i])} />
              </div>
            </section>

            {/* 11.1.1 · para onde foi o dinheiro (RN-11.10) */}
            <section className="painel" aria-labelledby="titulo-categorias">
              <div className="painel__topo">
                <h2 className="painel__titulo" id="titulo-categorias">Para onde foi o dinheiro</h2>
                <span className="painel__detalhe">{nomeDoMes(mes).replace(/^./, (c) => c.toUpperCase())}</span>
              </div>
              <div className="painel__corpo">
                {categorias.length ? (
                  <ul className="financeiro__categorias">
                    {categorias.map((c) => (
                      <li key={c.categoria}><BarraDeParte rotulo={c.categoria} detalhe={quantos(c.quantos, 'lançamento', 'lançamentos')} valor={brl(c.valor)} parte={c.parte} /></li>
                    ))}
                  </ul>
                ) : (
                  <p className="financeiro__sem">Nenhuma saída paga em {nomeDoMes(mes)}.</p>
                )}
              </div>
            </section>
          </div>

          {/* 11.5 · os próximos 30 dias (RN-11.08) */}
          <section className="painel" aria-labelledby="titulo-proximos">
            <div className="painel__topo">
              <h2 className="painel__titulo" id="titulo-proximos">Próximos 30 dias</h2>
              {proximos.length > 0 && <span className="painel__detalhe">{brl(aReceber)} a receber · {brl(aPagar)} a pagar</span>}
            </div>
            {proximos.length ? (
              <ul className="financeiro__proximos">
                {proximos.slice(0, 5).map((l) => {
                  const s = situacao(l);
                  return (
                    <li key={l.id} className="financeiro__proximo">
                      <span className="financeiro__dia">{dataCurtaIso(l.data)}</span>
                      <span className="financeiro__descricao"><strong>{l.descricao}</strong><span>{l.contrato ? l.cliente : l.categoria}</span></span>
                      <span className="financeiro__situacao">{s.nome === 'Atrasado' && <Selo tom="alerta">Atrasado</Selo>}</span>
                      <span className={'financeiro__valor' + (l.tipo === 'entrada' ? ' financeiro__valor--entrada' : '')}>{comSinal(l)}</span>
                    </li>
                  );
                })}
                {proximos.length > 5 && <li className="financeiro__mais">E mais {quantos(proximos.length - 5, 'previsto', 'previstos')}, na lista do mês deles</li>}
              </ul>
            ) : (
              <p className="financeiro__sem financeiro__sem--painel">Nada previsto para os próximos 30 dias.</p>
            )}
          </section>

          {/* 11.3 · os lançamentos do mês */}
          <section className="painel" aria-labelledby="titulo-lancamentos">
            <div className="painel__topo">
              <h2 className="visualmente-escondido" id="titulo-lancamentos">Os lançamentos de {nomeDoMes(mes)}</h2>
              <Abas rotulo="Filtrar os lançamentos" escolhida={aba} aoEscolher={(v) => mudar({ aba: v === 'todos' ? null : v })}
                abas={(Object.keys(ABAS) as Aba[]).map((v) => ({ valor: v, texto: { todos: 'Todos', entradas: 'Entradas', saidas: 'Saídas' }[v], quantidade: doMes.filter(ABAS[v]).length }))} />
              <span className="painel__detalhe">{mesPorExtenso(mes)}</span>
            </div>
            <div className="tabela financeiro__tabela">
              <table>
                <thead>
                  <tr><th scope="col">Data</th><th scope="col">Descrição</th><th scope="col">Categoria</th><th scope="col">Situação</th><th scope="col" className="tabela__numero">Valor</th><th scope="col"><span className="visualmente-escondido">Ações</span></th></tr>
                </thead>
                <tbody>
                  {vistos.map((l) => {
                    const s = situacao(l);
                    return (
                      <tr key={l.id} data-linha="" onClick={(e) => !(e.target as HTMLElement).closest('a, button, [role="menu"]') && setGaveta({ id: l.id })}>
                        <td className="financeiro__data">{dataCurtaIso(l.data)}</td>
                        <td>
                          <span className="tabela__principal">
                            <a href={'?lancamento=' + l.id} data-abrir-lancamento={l.id} onClick={(e) => { e.preventDefault(); setGaveta({ id: l.id }); }}>{l.descricao}</a>
                            {(l.cliente || l.contrato || l.serie) && <span>{[l.cliente, l.contrato && 'Vem do contrato', l.serie && 'Todo mês'].filter(Boolean).join(' · ')}</span>}
                          </span>
                        </td>
                        <td>{l.categoria}</td>
                        <td><Selo tom={s.tom}>{s.nome}</Selo></td>
                        <td className={'tabela__numero financeiro__valor' + (l.tipo === 'entrada' ? ' financeiro__valor--entrada' : '')}>{comSinal(l)}</td>
                        <td className="financeiro__menu">
                          {!l.contrato && (
                            <MenuSuspenso rotulo={'Mais ações: ' + l.descricao} itens={[
                              ...(!l.pago ? [{ texto: 'Marcar como pago', icone: 'check' as const, aoEscolher: () => marcarPago(l) }] : []),
                              { texto: 'Corrigir', aoEscolher: () => setGaveta({ id: l.id }) },
                              { texto: 'Apagar', icone: 'lixeira' as const, perigo: true, aoEscolher: () => setApagando(l) },
                            ]} />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {vistos.length === 0 && (
                <div className="tabela__vazio">
                  <strong>{{ todos: 'Nenhum lançamento', entradas: 'Nenhuma entrada', saidas: 'Nenhuma saída' }[aba]} em {nomeDoMes(mes)}</strong>
                  <p>O que for lançado com a data deste mês aparece aqui.</p>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* 11.2 e 11.3.2 · a gaveta do lançamento */}
      <GavetaLancamento aberta={!!gaveta} lancamento={aberto} verificar={gaveta?.verificar} clientes={clientes.map((c) => c.empresa)}
        aoFechar={fecharGaveta} aoSalvar={salvar} aoVerContrato={(id) => navigate('/contratos?ficha=' + id)} />

      {/* 11.3.4 · a confirmação de apagar */}
      <Dialogo aberto={!!apagando} aoFechar={() => { setApagando(null); mudar({ apagar: null }); }} className="janela" rotuloId="apagar-titulo">
        {apagando && (
          <form className="janela__form" noValidate onSubmit={(e) => apagar(e, false)}>
            <div className="janela__topo">
              <div>
                <h2 className="janela__titulo" id="apagar-titulo">Apagar {apagando.tipo === 'entrada' ? 'a entrada' : 'a saída'} de {brl(apagando.valor)}?</h2>
                <p className="janela__texto">{apagando.descricao}, de {dataCurtaIso(apagando.data)}. {apagando.serie ? 'Ela se repete todo mês.' : 'Ela sai da lista e dos números do mês.'}</p>
              </div>
              <BotaoIcone icone="fechar" rotulo="Cancelar" onClick={() => { setApagando(null); mudar({ apagar: null }); }} />
            </div>
            <div className="janela__rodape">
              <Botao tamanho="p" onClick={() => { setApagando(null); mudar({ apagar: null }); }}>Cancelar</Botao>
              {apagando.serie && <Botao tamanho="p" onClick={(e) => apagar(e, true)}>Esta e as próximas</Botao>}
              <Botao variante="principal" tamanho="p" type="submit">{apagando.serie ? 'Só esta' : 'Apagar'}</Botao>
            </div>
          </form>
        )}
      </Dialogo>
    </main>
  );
}
