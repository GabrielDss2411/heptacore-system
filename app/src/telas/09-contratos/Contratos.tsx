import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router';
import { Botao, BotaoTexto, Selo } from '@heptacore/componentes';
import { Abas } from '../../casca/Abas';
import { documentoDoComercial } from '../../casca/comercial';
import { useIr } from '../../casca/navegar';
import { useCarteira } from '../../carteira/ProvedorDaCarteira';
import { Bloco, Ficha, focarQuemAbriu } from '../../carteira/Ficha';
import { Dados, Historico, Marcos, Numeros, type Marco } from '../../carteira/partes';
import { HOJE, abertas, milSempre, proximaParcela, recebido, situacaoDoContrato, vencida } from '../../carteira/regras';
import type { Contrato } from '../../dados/tipos';
import { dataCurta, dataDe, diasEntre, reais } from '../../leads/regras';

// Fluxo 9 · Contratos (2-especificacao/flows/09-contratos.md), da proposta aceita à última parcela: o que falta assinar, o que
// já entrou e o que ainda vai entrar. As parcelas 40/30/30 e a pausa com 15 dias de atraso vêm do modelo do contrato
// (comercial:vendas/contrato/). Os estados pelo endereço: ?aba=assinatura|receber|quitados, ?ficha=id, ?assinar=id,
// ?pagar=id&parcela=n e ?estado=vazio.

type Visao = 'todos' | 'assinatura' | 'receber' | 'quitados';
const VISOES: Record<Visao, (k: Contrato) => boolean> = {
  todos: () => true,
  assinatura: (k) => k.estado === 'assinatura',
  receber: (k) => k.estado === 'vigente' && abertas(k).length > 0,
  quitados: (k) => k.estado === 'vigente' && !abertas(k).length,
};
const VAZIO: Record<Visao, [string, string]> = {
  todos: ['Nenhum contrato aqui', 'Os contratos aparecem aqui.'],
  assinatura: ['Nenhum contrato esperando a assinatura', 'Quando uma proposta é aceita, o contrato enviado aparece aqui até a assinatura.'],
  receber: ['Nenhuma parcela a receber', 'Os contratos com parcela em aberto aparecem aqui.'],
  quitados: ['Nenhum contrato quitado ainda', 'Quando a última parcela de um contrato é paga, ele aparece aqui.'],
};
const DOCUMENTO = documentoDoComercial('comercial/vendas/contrato/modelo-de-contrato.html');

export function Contratos() {
  const [busca, setBusca] = useSearchParams();
  const ir = useIr();
  const { contratos: todos, clientes, assinar, pagar, lembrarAssinatura } = useCarteira();
  const contratos = busca.get('estado') === 'vazio' ? [] : todos;
  const cliente = Object.fromEntries(clientes.map((c) => [c.id, c]));
  const visao = (Object.keys(VISOES).includes(busca.get('aba') ?? '') ? busca.get('aba') : 'todos') as Visao;
  const [aberta, setAberta] = useState<string | null>(null);
  const feito = useRef(false);

  useEffect(() => {
    document.title = 'Contratos · HeptaCore';
    if (feito.current) return;
    feito.current = true;
    const existe = (id: string | null) => !!id && todos.some((k) => k.id === id);
    if (existe(busca.get('assinar'))) assinar(busca.get('assinar')!, true);
    if (existe(busca.get('pagar'))) pagar(busca.get('pagar')!, +(busca.get('parcela') || 0), true);
    if (existe(busca.get('ficha'))) setAberta(busca.get('ficha'));
  }, []);

  // o que falta assinar e o que venceu vêm primeiro; depois, do mais novo para o mais antigo
  const vistos = contratos.filter(VISOES[visao]).sort((a, b) => situacaoDoContrato(a).ordem - situacaoDoContrato(b).ordem || b.numero.localeCompare(a.numero));
  const vig = contratos.filter((k) => k.estado === 'vigente');
  const total = vig.reduce((s, k) => s + k.valor, 0);
  const entrou = vig.reduce((s, k) => s + recebido(k), 0);
  const vencidas = vig.flatMap((k) => k.parcelas.filter(vencida));
  const esperando = contratos.filter((k) => k.estado === 'assinatura');
  const k = aberta ? contratos.find((x) => x.id === aberta) : undefined;
  const fechar = () => { const id = aberta; setAberta(null); focarQuemAbriu(id); };

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Contratos</h1>
          <p className="pagina__texto">Da proposta aceita à última parcela: o que falta assinar, o que já entrou e o que ainda vai entrar de cada contrato.</p>
        </div>
      </div>
      {/* 9.1.1 · os números dos contratos */}
      {contratos.length > 0 && (
        <Numeros titulo="Os números dos contratos" itens={[
          { rotulo: 'Em contratos', valor: milSempre(total), detalhe: `${vig.length} ${vig.length === 1 ? 'contrato assinado' : 'contratos assinados'}` },
          { rotulo: 'Recebido', valor: milSempre(entrou), detalhe: total ? `${Math.round((entrou / total) * 100)}% do valor dos contratos` : 'Nada recebido ainda' },
          { rotulo: 'A receber', valor: milSempre(total - entrou), detalhe: vencidas.length ? `${vencidas.length} ${vencidas.length === 1 ? 'parcela vencida' : 'parcelas vencidas'}: ${reais(vencidas.reduce((s, x) => s + x.valor, 0))}` : 'Nenhuma parcela vencida' },
          { rotulo: 'Aguardando assinatura', valor: esperando.length, detalhe: esperando.length ? esperando.map((x) => `${x.empresa} · ${milSempre(x.valor)}`).join(', ') : 'Nenhum contrato esperando' },
        ]} />
      )}
      <section className="painel" aria-labelledby="titulo-contratos">
        <div className="painel__topo">
          <h2 className="visualmente-escondido" id="titulo-contratos">A lista dos contratos</h2>
          {contratos.length > 0 && (
            <>
              {/* 9.1.2 · as abas */}
              <Abas rotulo="Os contratos por situação" escolhida={visao}
                aoEscolher={(v) => { const nova = new URLSearchParams(busca); if (v === 'todos') nova.delete('aba'); else nova.set('aba', v); setBusca(nova, { replace: true }); }}
                abas={(Object.keys(VISOES) as Visao[]).map((v) => ({ valor: v, texto: { todos: 'Todos', assinatura: 'Aguardando assinatura', receber: 'A receber', quitados: 'Quitados' }[v], quantidade: contratos.filter(VISOES[v]).length }))} />
              <span className="painel__detalhe">40% na assinatura, 30% na construção aprovada e 30% na primeira entrega no ar.</span>
            </>
          )}
        </div>
        {contratos.length === 0 ? (
          <div className="tabela__vazio">
            <strong>Nenhum contrato ainda</strong>
            <p>Quando uma proposta é aceita, o contrato aparece aqui, aguardando a assinatura.</p>
            <Botao tamanho="p" {...ir('/propostas')}>Abrir as propostas</Botao>
          </div>
        ) : (
          <div className="tabela">
            <table>
              <thead>
                <tr><th scope="col">Contrato</th><th scope="col">Situação</th><th scope="col" className="tabela__numero">Valor</th><th scope="col">Recebido</th><th scope="col">Próxima parcela</th></tr>
              </thead>
              <tbody>
                {vistos.map((x) => {
                  const s = situacaoDoContrato(x);
                  const r = recebido(x), parte = Math.round((r / x.valor) * 100);
                  const pr = proximaParcela(x);
                  return (
                    <tr key={x.id} data-linha="" onClick={(e) => !(e.target as HTMLElement).closest('a, button') && setAberta(x.id)}>
                      <td><span className="tabela__principal"><a href="#" data-abrir-ficha={x.id} onClick={(e) => { e.preventDefault(); setAberta(x.id); }}>{x.empresa}</a><span>Nº {x.numero} · {x.projeto}</span></span></td>
                      <td><Selo tom={s.tom}>{s.nome}</Selo></td>
                      <td className="tabela__numero">{reais(x.valor)}</td>
                      <td>
                        <span className="recebido">
                          <span className="recebido__valor">{reais(r)} <span>· {parte}%</span></span>
                          <span className="recebido__trilho" aria-hidden="true"><span style={{ '--parte': parte + '%' } as CSSProperties} /></span>
                        </span>
                      </td>
                      <td>
                        <span className="tabela__passo tabela__passo--curto">
                          {pr ? <><strong className={pr.alerta ? 'tabela__alerta' : undefined}>{reais(pr.x.valor)}</strong><span>{pr.quando}</span></> : <><strong>—</strong><span>Todas as parcelas pagas</span></>}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {vistos.length === 0 && <div className="tabela__vazio"><strong>{VAZIO[visao][0]}</strong><p>{VAZIO[visao][1]}</p></div>}
          </div>
        )}
      </section>

      {/* 9.3 · a ficha do contrato: o caminho, as parcelas, os dados e o histórico */}
      {k && (() => {
        const s = situacaoDoContrato(k);
        const espera = k.estado === 'assinatura' ? diasEntre(dataDe(k.enviado), HOJE) : 0;
        const venc = k.parcelas.find(vencida);
        const aviso = venc
          ? `A ${venc.nome.toLowerCase()} (${reais(venc.valor)}) venceu em ${dataCurta(dataDe(venc.vence!))}. Ligue para ${k.contato} hoje. Com mais de 15 dias de atraso, o contrato permite pausar o projeto (cláusula 07).`
          : espera >= 2 ? `Enviado há ${espera} dias. Ligue para ${k.contato} e pergunte o que falta para assinar.` : '';
        const quitado = !abertas(k).length && k.estado === 'vigente';
        const ultima = quitado ? k.parcelas.map((x) => x.paga!).sort().at(-1)! : null;
        const caminho: Marco[] = [
          { estado: 'feito', quando: dataCurta(dataDe(k.aceite)), texto: `Proposta aceita · projeto ${k.opcao.toLowerCase()}` },
          { estado: 'feito', quando: dataCurta(dataDe(k.enviado)), texto: 'Contrato enviado para a assinatura eletrônica' },
          { estado: k.assinado ? 'feito' : 'atual', quando: k.assinado ? dataCurta(dataDe(k.assinado)) : 'Agora', texto: k.assinado ? 'Contrato assinado: o CS assume, e o projeto começa no Diagnóstico' : `Esperando a assinatura de ${k.contato}` },
          { estado: quitado ? 'feito' : k.assinado ? 'atual' : 'depois', quando: quitado ? dataCurta(dataDe(ultima!)) : 'Depois', texto: quitado ? 'Quitado: a última parcela foi paga' : 'A última parcela, na primeira entrega no ar' },
        ];
        const c = k.cliente ? cliente[k.cliente] : undefined;
        return (
          <Ficha aberta aoFechar={fechar} rotuloFechar="Fechar o contrato" selo={s} titulo={k.empresa} subtitulo={`Contrato nº ${k.numero} · ${k.projeto}`}
            acoes={<>
              {k.estado === 'assinatura' && <>
                <Botao variante="principal" tamanho="p" onClick={() => assinar(k.id)}>Marcar como assinado</Botao>
                <Botao tamanho="p" onClick={() => lembrarAssinatura(k.id)}>Lembrar a assinatura</Botao>
              </>}
              <Botao tamanho="p" href={DOCUMENTO} target="_blank" rel="noopener">Ver o documento</Botao>
              {k.cliente && <Botao tamanho="p" {...ir('/clientes/' + k.cliente)}>Ver o cliente</Botao>}
            </>}
          >
            {aviso && <p className="aviso gaveta__aviso">{aviso}</p>}
            <Bloco id="caminho" rotulo="O caminho do contrato"><Marcos atual="" itens={caminho} /></Bloco>
            <Bloco id="parcelas" rotulo={`As parcelas · ${reais(recebido(k))} de ${reais(k.valor)}`}>
              <ol className="parcelas">
                {k.parcelas.map((x, i) => (
                  <li className="parcelas__item" key={i}>
                    <span className="parcelas__nome"><strong>{x.nome}</strong><span>{x.quando}</span></span>
                    <span className="parcelas__valor">{reais(x.valor)}</span>
                    <span className="parcelas__estado">
                      {x.paga ? <Selo tom="ganho">Paga em {dataCurta(dataDe(x.paga))}</Selo>
                        : vencida(x) ? <Selo tom="alerta">Vencida em {dataCurta(dataDe(x.vence!))}</Selo>
                        : <span className="parcelas__quando">{x.vence ? 'Vence ' + dataCurta(dataDe(x.vence)) : x.quando}</span>}
                      {!x.paga && k.estado === 'vigente' && <BotaoTexto className="parcelas__pagar" onClick={() => pagar(k.id, i)}>Registrar o pagamento</BotaoTexto>}
                    </span>
                  </li>
                ))}
              </ol>
            </Bloco>
            <Bloco id="dados" rotulo="Dados">
              <Dados pares={[
                ['Número', k.numero],
                ['Cliente', c ? <a {...ir('/clientes/' + c.id)}>{c.empresa}</a> : k.empresa],
                ['Projeto', k.projeto],
                ['Tipo', k.tipo],
                ['Opção', k.opcao],
                ['Valor', reais(k.valor)],
                ['Acompanhamento do mês', 'A definir no quadro de ofertas'],
                ['Responsável', k.resp.nome],
              ]} />
            </Bloco>
            <Bloco id="historico" rotulo="Histórico"><Historico itens={k.historico} /></Bloco>
          </Ficha>
        );
      })()}
    </main>
  );
}
