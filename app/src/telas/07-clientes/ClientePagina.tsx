import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { Botao, BotaoTexto, Icone, Selecao, Selo } from '@heptacore/componentes';
import { Abas } from '../../casca/Abas';
import { EM_BREVE, useAvisar } from '../../casca/AvisoFlutuante';
import { useIr } from '../../casca/navegar';
import { documentoDoComercial } from '../../casca/comercial';
import { useCarteira } from '../../carteira/ProvedorDaCarteira';
import { prontasDe } from '../../carteira/mensagens';
import { ListaDeProjetos } from '../../carteira/ListaDeProjetos';
import { Dados, Marcos, type Marco } from '../../carteira/partes';
import { ETAPAS_HEPTA, FASES, HOJE_ISO, MARCOS, NIVEIS, SINAIS, ano, comDia, diaDoCliente, dois, motivoDaLigacao, primeiroNome, saude } from '../../carteira/regras';
import { LEADS } from '../../dados/leads';
import type { Cliente, Relacionamento, Sinal } from '../../dados/tipos';
import { dataCurta, dataDe, reais, somarDias } from '../../leads/regras';

// Fluxo 7.2 a 7.7 · a página do cliente (2-especificacao/flows/07-clientes.md). Pelo padrão do Attio, do Twenty, do Pipedrive
// e do HubSpot no Mobbin (1-descoberta/pesquisa/clientes.md): a migalha de volta para a lista, o cabeçalho com as ações, o
// caminho do lead ao cliente, as abas no meio e os dados ao lado. Os estados pelo endereço: /clientes/:id,
// ?aba=visao|historico|documentos|emails|mensagens, ?mostrar=, ?enviada=W21, ?anexo=1 e ?sinal=&nivel=.

type AbaDoCliente = 'visao' | 'projetos' | 'historico' | 'documentos' | 'emails' | 'mensagens';
const ABAS: AbaDoCliente[] = ['visao', 'projetos', 'historico', 'documentos', 'emails', 'mensagens'];
const TIPOS = { conversa: 'Carteira', funil: 'Funil', email: 'E-mail', mensagem: 'Mensagem', documento: 'Documento' } as const;
type Tipo = keyof typeof TIPOS;
const LEAD = Object.fromEntries(LEADS.map((l) => [l.id, l]));
const doDia = (q: string) => {
  const [d, m] = q.split('/').map(Number);
  return new Date(2026, m - 1, d);
};
const comHora = (iso: string, hora: string) => new Date(dataDe(iso).getTime() + +hora.slice(0, 2) * 3600000);

/** O histórico junta tudo o que aconteceu com o cliente: o que veio do lead, a carteira, os e-mails, as mensagens e os documentos. */
function linhaDoTempo(c: Cliente, r: Relacionamento) {
  const L = c.lead ? LEAD[c.lead] : undefined;
  const itens: { tipo: Tipo; quando: string; texto: string; ordem: Date }[] = [];
  const vistos = new Set<string>();
  const por = (lista: { quando: string; texto: string }[], tipo: Tipo) =>
    lista.forEach((x) => {
      const chave = x.quando + x.texto;
      if (vistos.has(chave)) return;
      vistos.add(chave);
      itens.push({ tipo, quando: x.quando, texto: x.texto, ordem: x.quando.startsWith('Hoje') ? new Date(2026, 11, 6) : doDia(x.quando) });
    });
  por(c.historico, 'conversa');
  if (L) por(L.historico, 'funil');
  r.emails.forEach((x) => itens.push({ tipo: 'email', quando: dataCurta(dataDe(x.data)) + ', ' + x.hora.replace(':', 'h'), texto: `${x.codigo} · ${x.assunto} · ${x.quem}`, ordem: comHora(x.data, x.hora) }));
  r.mensagens.forEach((x) => itens.push({ tipo: 'mensagem', quando: x.data === HOJE_ISO ? 'Hoje, agora' : dataCurta(dataDe(x.data)) + ', ' + x.hora.replace(':', 'h'), texto: `${x.codigo} · ${x.nome} · ${x.quem}`, ordem: x.data === HOJE_ISO ? new Date(2026, 11, 6, 1) : comHora(x.data, x.hora) }));
  r.documentos.forEach((x) => itens.push({ tipo: 'documento', quando: x.data === HOJE_ISO ? 'Hoje, agora' : dataCurta(dataDe(x.data)), texto: `${x.nome} · ${x.quem}`, ordem: x.data === HOJE_ISO ? new Date(2026, 11, 6, 2) : dataDe(x.data) }));
  return itens.sort((a, b) => b.ordem.getTime() - a.ordem.getTime());
}

/** O texto da mensagem, com o que falta completar ([entre colchetes]) marcado. */
function ComLacunas({ texto }: { texto: string }) {
  const partes = texto.split(/(\[[^\]]+\])/g);
  return <>{partes.map((p, i) => (p.startsWith('[') && p.endsWith(']') ? <mark key={i} className="mensagem__lacuna">{p}</mark> : p))}</>;
}

/** O link que abre numa aba nova, com o ícone e o aviso para o leitor de tela. */
const Fora = ({ href, children, escondido }: { href: string; children: ReactNode; escondido: string }) => (
  <a className="tabela__link" href={href} target="_blank" rel="noopener">
    {children}
    <Icone nome="abrir-fora" />
    <span className="visualmente-escondido"> {escondido}</span>
  </a>
);

export function ClientePagina() {
  const { id = '' } = useParams();
  const [busca, setBusca] = useSearchParams();
  const ir = useIr();
  const avisar = useAvisar();
  const carteira = useCarteira();
  const { clientes, projetos, contratos, relacionamento, mudarSinal, mudarFase, marcarEnviada, anexar } = carteira;
  const c = busca.get('estado') === 'vazio' ? undefined : clientes.find((x) => x.id === id);
  const aba = (ABAS.includes(busca.get('aba') as AbaDoCliente) ? busca.get('aba') : 'visao') as AbaDoCliente;
  const [mostrar, setMostrar] = useState<Tipo | 'tudo'>((busca.get('mostrar') as Tipo) || 'tudo');
  const arquivo = useRef<HTMLInputElement>(null);
  const feito = useRef(false);

  // os estados pelo endereço que mudam os dados rodam uma vez, ao abrir a página
  useEffect(() => {
    if (feito.current || !c) return;
    feito.current = true;
    if (busca.get('enviada')) marcarEnviada(c.id, busca.get('enviada')!, true);
    if (busca.get('anexo')) anexar(c.id, 'Fotos das obras em andamento.zip', true);
    if (busca.get('sinal')) mudarSinal(c.id, busca.get('sinal') as keyof Cliente['saude'], (busca.get('nivel') as Sinal) || 'vermelho', true);
  }, [c?.id]);
  useEffect(() => { document.title = c ? `${c.empresa} · Clientes · HeptaCore` : 'Cliente não encontrado · Clientes · HeptaCore'; }, [c?.empresa]);

  const escolherAba = (v: string) => {
    const nova = new URLSearchParams(busca);
    if (v === 'visao') nova.delete('aba'); else nova.set('aba', v);
    setBusca(nova, { replace: true });
  };

  const migalhas = (atual: string) => (
    <nav className="migalhas" aria-label="Você está em">
      <a {...ir('/clientes')}>Clientes</a>
      <Icone nome="chevron-direita" />
      <span aria-current="page">{atual}</span>
    </nav>
  );

  if (!c) {
    return (
      <main className="pagina">
        {migalhas('Cliente não encontrado')}
        {/* 7.2.1.1 · o endereço com um cliente que não existe */}
        <div className="painel tabela__vazio">
          <strong>Não achamos este cliente</strong>
          <p>Ele pode ter mudado de nome ou saído da carteira. Volte para a lista e procure por lá.</p>
          <Botao tamanho="p" {...ir('/clientes')}>Ver os clientes</Botao>
        </div>
      </main>
    );
  }

  const r = relacionamento(c.id);
  const s = saude(c);
  const L = c.lead ? LEAD[c.lead] : undefined;
  const dia = diaDoCliente(c);
  const k = contratos.find((x) => x.cliente === c.id);
  const dosProjetos = projetos.filter((x) => x.cliente === c.id);
  const linha = linhaDoTempo(c, r);
  const filtrada = linha.filter((x) => mostrar === 'tudo' || x.tipo === mostrar);
  const prontas = prontasDe(c, r, projetos);

  // 7.2.1 · o caminho do lead ao cliente, com a data de cada etapa; a entrada do lead não vem depois do diagnóstico
  const etapas: [string, string, string][] = [
    ['Lead', L ? dataCurta(dataDe([L.entrouEm.slice(0, 10), L.diagnostico?.data].filter(Boolean).sort()[0] as string)) : 'Antes do sistema', 'Origem: ' + (L ? L.origem : c.origem)],
    ['Diagnóstico', L?.diagnostico ? dataCurta(dataDe(L.diagnostico.data)) : '—', L?.diagnostico ? `Com ${L.diagnostico.closer}` : ''],
    ['Proposta', L?.proposta ? dataCurta(dataDe(L.proposta.data)) : '—', L?.proposta ? `Opção ${L.proposta.opcao}` : ''],
    ['Contrato', dataCurta(dataDe(c.desde)), reais(c.valor)],
    ['Cliente', FASES[c.fase], dia <= 90 ? `Dia ${dia} de 90` : `Há ${Math.round(dia / 30)} meses`],
  ];
  const marcos: Marco[] = MARCOS.map(([d, texto], i) => ({ estado: i < c.marcos ? 'feito' : i === c.marcos ? 'atual' : 'depois', quando: `Dia ${d} · ${dataCurta(somarDias(dataDe(c.desde), d))}`, texto }));
  if (c.marcos >= MARCOS.length) marcos.push({ estado: 'atual', quando: `Todo mês · ${comDia(dataDe(c.proximo.data))}`, texto: 'O acompanhamento do mês (E19)' });
  const quantidade = { projetos: dosProjetos.length, historico: linha.length, documentos: r.documentos.length, emails: r.emails.length, mensagens: r.mensagens.length };
  const NOMES_ABAS: Record<AbaDoCliente, string> = { visao: 'Visão geral', projetos: 'Projetos', historico: 'Histórico', documentos: 'Documentos', emails: 'E-mails', mensagens: 'Mensagens' };

  const copiar = async (texto: string) => {
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      /* sem a área de transferência, o aviso continua */
    }
    avisar(texto.includes('[') ? 'Mensagem copiada. Complete o que está entre colchetes antes de enviar.' : 'Mensagem copiada. Cole no WhatsApp do cliente.');
  };

  const painel = (v: AbaDoCliente, conteudo: ReactNode) => (
    <section className="registro__aba" role="tabpanel" id={'painel-' + v} aria-labelledby={'aba-' + v} hidden={aba !== v}>
      {aba === v && conteudo}
    </section>
  );

  return (
    <main className="pagina">
      {migalhas(c.empresa)}
      {/* 7.2.1 · o cabeçalho: a saúde, o nome, o contato e as ações */}
      <div className="pagina__cabecalho registro__cabecalho">
        <div>
          <Selo className="registro__selo" tom={s.tom}>{s.nome}</Selo>
          <h1 className="pagina__titulo registro__titulo" tabIndex={-1}>{c.empresa}</h1>
          <p className="pagina__texto">{c.contato}, {c.cargo} · {c.setor} · {c.cidade}</p>
        </div>
        <div className="registro__acoes">
          <div className="gaveta__etapa">
            <span aria-hidden="true">Fase</span>
            <Selecao aria-label="Fase" tamanho="p" valor={c.fase} aoMudar={(v) => mudarFase(c.id, v as Cliente['fase'])}
              opcoes={Object.entries(FASES).map(([v, n]) => ({ valor: v, texto: n }))} />
          </div>
          {L && <Botao tamanho="p" {...ir('/leads?gaveta=' + L.id)}>Ver o lead</Botao>}
          {/* RN-12.04 · o portal como o cliente vê */}
          <Botao tamanho="p" icone="olho" {...ir('/portal?cliente=' + c.id)}>Ver como o cliente</Botao>
          <Botao variante="principal" tamanho="p" onClick={() => { escolherAba('mensagens'); setTimeout(() => document.getElementById('aba-mensagens')?.focus()); }}>
            Escrever uma mensagem
          </Botao>
        </div>
      </div>
      {/* 7.2.1 · o caminho do cliente na HeptaCore: do lead ao cliente, com a data de cada etapa */}
      <section className="painel" aria-labelledby="titulo-jornada">
        <h2 className="visualmente-escondido" id="titulo-jornada">O caminho do cliente na HeptaCore</h2>
        <ol className="jornada">
          {etapas.map(([nome, quando, det], i) => (
            <li key={nome} className={'jornada__etapa' + (i === 4 ? ' jornada__etapa--atual' : ' jornada__etapa--feita')} aria-current={i === 4 ? 'step' : undefined}>
              <span className="jornada__numero">{dois(i + 1)}</span>
              <span className="jornada__nome">{nome}</span>
              <span className="jornada__quando">{quando}</span>
              {det && <span className="jornada__detalhe">{det}</span>}
            </li>
          ))}
        </ol>
      </section>
      <div className="registro">
        <div className="registro__principal painel">
          {/* 7.2.3 · as abas: visão geral, histórico, documentos, e-mails e mensagens */}
          <div className="painel__topo">
            <Abas rotulo="As partes do cliente" escolhida={aba} aoEscolher={escolherAba}
              abas={ABAS.map((v) => ({ valor: v, texto: NOMES_ABAS[v], id: 'aba-' + v, controla: 'painel-' + v, quantidade: v === 'visao' ? undefined : quantidade[v] }))} />
          </div>

          {/* 7.3 · a visão geral: a ligação, a saúde, o plano dos 90 dias e o próximo passo */}
          {painel('visao', <>
            {s.ligar && <p className="aviso registro__aviso">{motivoDaLigacao(c)}</p>}
            <div className="registro__colunas">
              <section className="registro__bloco" aria-labelledby="bloco-proximo">
                <h3 className="gaveta__rotulo" id="bloco-proximo">O próximo passo</h3>
                <p className="registro__proximo"><strong>{comDia(dataDe(c.proximo.data))}</strong>{c.proximo.texto}</p>
              </section>
              <section className="registro__bloco" aria-labelledby="bloco-saude">
                <h3 className="gaveta__rotulo" id="bloco-saude">Saúde</h3>
                <div className="saude">
                  {(Object.keys(SINAIS) as (keyof Cliente['saude'])[]).map((kk) => (
                    <div className="saude__sinal" key={kk}>
                      <span className="saude__nome" aria-hidden="true">{SINAIS[kk][0]}</span>
                      {/* cada nível com o que ele quer dizer neste sinal, na linha de apoio da opção */}
                      <Selecao aria-label={SINAIS[kk][0]} tamanho="p" className="saude__selecao" valor={c.saude[kk]} aoMudar={(v) => mudarSinal(c.id, kk, v as Sinal)}
                        opcoes={(Object.keys(NIVEIS) as Sinal[]).map((n) => ({ valor: n, texto: NIVEIS[n], detalhe: SINAIS[kk][1][n] }))} />
                    </div>
                  ))}
                </div>
                <p className="gaveta__nota">Revista toda semana nos primeiros 90 dias, e todo mês depois.</p>
              </section>
            </div>
            <section className="registro__bloco" aria-labelledby="bloco-dias">
              <h3 className="gaveta__rotulo" id="bloco-dias">{dia <= 90 ? `Os primeiros 90 dias · dia ${dia}` : 'Os primeiros 90 dias · concluídos'}</h3>
              <Marcos itens={marcos} />
            </section>
          </>)}

          {/* 13.1 · os projetos do cliente: a mesma lista de Operações › Projetos, e o clique abre a página do projeto */}
          {painel('projetos', (
            <ListaDeProjetos embutida filtros={false} chaveAba="projetos" projetos={dosProjetos} clientes={clientes}
              link={(x) => ir(`/clientes/${c.id}/projetos/${x.id}`)}
              vazio={{ titulo: 'Nenhum projeto ainda', texto: 'O projeto aparece aqui quando o contrato for assinado, com a etapa e o prazo.' }} />
          ))}

          {/* 7.4 · o histórico, com o filtro por tipo */}
          {painel('historico', <>
            <div className="registro__barra">
              <div className="gaveta__etapa">
                <span aria-hidden="true">Mostrar</span>
                <Selecao aria-label="Mostrar" tamanho="p" valor={mostrar} aoMudar={(v) => setMostrar(v as Tipo | 'tudo')}
                  opcoes={[{ valor: 'tudo', texto: 'Tudo' }, ...(Object.keys(TIPOS) as Tipo[]).map((v) => ({
                    valor: v, texto: v === 'conversa' ? 'Carteira e conversas' : v === 'funil' ? 'Funil de vendas' : TIPOS[v] + 's',
                  }))]} />
              </div>
              <span className="painel__detalhe">{filtrada.length} de {linha.length}</span>
            </div>
            {filtrada.length ? (
              <ol className="historico historico--tipos">
                {filtrada.map((x, i) => (
                  <li key={i}><span><span className="historico__tipo">{TIPOS[x.tipo]}</span>{x.texto}</span><time>{x.quando}</time></li>
                ))}
              </ol>
            ) : (
              <div className="tabela__vazio"><strong>Nada deste tipo ainda</strong><p>Troque o filtro para ver o resto do histórico.</p></div>
            )}
          </>)}

          {/* 7.5 · os documentos: os que a HeptaCore gera no caminho do cliente, e os anexados */}
          {painel('documentos', <>
            <div className="registro__barra">
              <span className="painel__detalhe">O pitch, o plano, a proposta e o contrato entram sozinhos. Os arquivos do cliente, pelo anexo.</span>
              <Botao tamanho="p" icone="clipe" onClick={() => arquivo.current?.click()}>Anexar um arquivo</Botao>
            </div>
            {r.documentos.length ? (
              <div className="tabela tabela--registro">
                <table>
                  <thead><tr><th scope="col">Documento</th><th scope="col">Etapa</th><th scope="col">Data</th><th scope="col"><span className="visualmente-escondido">Abrir</span></th></tr></thead>
                  <tbody>
                    {r.documentos.map((x, i) => (
                      <tr key={i}>
                        <td><span className="registro__arquivo"><Icone nome="documento" /><span className="tabela__principal"><strong>{x.nome}</strong><span>{x.tipo} · {x.quem}</span></span></span></td>
                        <td>{x.etapa}</td>
                        <td>{x.data === HOJE_ISO ? 'Hoje' : ano(x.data)}</td>
                        <td className="tabela__numero">
                          <span className="registro__links">
                            {x.abrir ? (
                              <Fora href={documentoDoComercial(x.abrir)} escondido={`${x.nome} numa aba nova`}>Abrir</Fora>
                            ) : (
                              <a className="tabela__link" href="#" onClick={(e) => { e.preventDefault(); avisar('Baixar o arquivo: ' + EM_BREVE.charAt(0).toLowerCase() + EM_BREVE.slice(1)); }}>
                                Baixar<span className="visualmente-escondido"> {x.nome}</span>
                              </a>
                            )}
                            {x.pdf && <a className="tabela__link" href={documentoDoComercial(x.pdf)} target="_blank" rel="noopener">PDF<span className="visualmente-escondido"> de {x.nome}</span></a>}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="tabela__vazio"><strong>Nenhum documento ainda</strong><p>O pitch, o plano do diagnóstico, a proposta e o contrato aparecem aqui quando são enviados.</p></div>
            )}
          </>)}

          {/* 7.6 · os e-mails enviados, pelos modelos do processo de vendas (E01 a E20) */}
          {painel('emails', <>
            <div className="registro__barra">
              <span className="painel__detalhe">Os e-mails saem dos modelos do processo de vendas (E01 a E20), e o clique mostra o modelo enviado.</span>
            </div>
            {r.emails.length ? (
              <div className="tabela tabela--registro">
                <table>
                  <thead><tr><th scope="col">E-mail</th><th scope="col">Enviado</th><th scope="col">Situação</th><th scope="col"><span className="visualmente-escondido">Ver</span></th></tr></thead>
                  <tbody>
                    {r.emails.map((x, i) => (
                      <tr key={i}>
                        <td><span className="tabela__principal"><strong>{x.assunto}</strong><span>{x.codigo} · {x.quem}</span></span></td>
                        <td>{dataCurta(dataDe(x.data))}, {x.hora.replace(':', 'h')}</td>
                        <td><Selo tom={x.aberto ? 'ganho' : 'atencao'}>{x.aberto ? `Aberto ${x.aberto === 1 ? '1 vez' : x.aberto + ' vezes'}` : 'Não aberto'}</Selo></td>
                        <td className="tabela__numero"><Fora href={documentoDoComercial(x.arquivo)} escondido={`${x.assunto}, numa aba nova`}>Ver o e-mail</Fora></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="tabela__vazio"><strong>Nenhum e-mail registrado</strong><p>Os e-mails enviados pelos modelos do processo de vendas aparecem aqui, com a data e se foram abertos.</p></div>
            )}
          </>)}

          {/* 7.7 · as mensagens do WhatsApp: as prontas para a situação do cliente e as enviadas */}
          {painel('mensagens', <>
            <section className="registro__bloco" aria-labelledby="bloco-prontas">
              <h3 className="gaveta__rotulo" id="bloco-prontas">Prontas para {primeiroNome(c.contato)}</h3>
              {prontas.length ? (
                <ul className="mensagens">
                  {prontas.map((m) => (
                    <li className="mensagem" key={m.codigo}>
                      <div className="mensagem__topo">
                        <span className="mensagem__nome"><span className="mensagem__codigo">{m.codigo}</span>{m.nome}</span>
                        <span className="mensagem__quando">{m.quando}</span>
                      </div>
                      <p className="mensagem__texto"><ComLacunas texto={m.texto} /></p>
                      <div className="mensagem__acoes">
                        <Botao tamanho="p" icone="copiar" onClick={() => copiar(m.texto)}>Copiar</Botao>
                        <BotaoTexto onClick={() => { marcarEnviada(c.id, m.codigo); setTimeout(() => document.getElementById('bloco-enviadas')?.focus()); }}>Marcar como enviada</BotaoTexto>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="gaveta__nota">Nenhuma mensagem pronta para a fase do cliente agora.</p>
              )}
              {prontas.some((m) => m.texto.includes('[')) && <p className="gaveta__nota registro__dica">Complete o que está marcado antes de enviar.</p>}
            </section>
            <section className="registro__bloco" aria-labelledby="bloco-enviadas">
              <h3 className="gaveta__rotulo" id="bloco-enviadas" tabIndex={-1}>Enviadas</h3>
              {r.mensagens.length ? (
                <ul className="mensagens">
                  {r.mensagens.map((m, i) => (
                    <li className="mensagem mensagem--enviada" key={i}>
                      <div className="mensagem__topo">
                        <span className="mensagem__nome"><span className="mensagem__codigo">{m.codigo}</span>{m.nome}</span>
                        <span className="mensagem__quando">{m.data === HOJE_ISO ? 'Hoje' : dataCurta(dataDe(m.data))}, {m.hora.replace(':', 'h')} · {m.quem}</span>
                      </div>
                      <p className="mensagem__texto"><ComLacunas texto={m.texto} /></p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="tabela__vazio"><strong>Nenhuma mensagem registrada</strong><p>Use uma mensagem pronta e marque como enviada para ela aparecer aqui.</p></div>
              )}
            </section>
          </>)}
        </div>

        {/* 7.2.2 · os dados ao lado, fixos em todas as abas: o contato, o contrato e os projetos */}
        <aside className="registro__lado" aria-label="Os dados do cliente">
          <section className="painel" aria-labelledby="lado-contato">
            <div className="painel__topo"><h2 className="painel__titulo" id="lado-contato">Contato</h2></div>
            <div className="painel__corpo">
              <Dados pares={[
                ['Nome', `${c.contato}, ${c.cargo}`],
                ['E-mail', r.email ? <a href={'mailto:' + r.email}>{r.email}</a> : ''],
                ['Telefone', r.telefone ? <a href={'tel:+55' + r.telefone.replace(/\D/g, '')}>{r.telefone}</a> : ''],
                ['Equipe', r.equipe || L?.equipe || ''],
                ['Setor', c.setor],
                ['Cidade', c.cidade],
                ['Origem', c.origem],
              ]} />
            </div>
          </section>
          <section className="painel" aria-labelledby="lado-contrato">
            <div className="painel__topo">
              <h2 className="painel__titulo" id="lado-contrato">Contrato</h2>
              {k && <a className="tabela__link" {...ir('/contratos?ficha=' + k.id)}>Ver o contrato</a>}
            </div>
            <div className="painel__corpo">
              <Dados pares={[
                ['Número', k ? k.numero : ''],
                ['Valor', reais(c.valor)],
                ['Cliente desde', ano(c.desde)],
                ['CS', c.cs.nome],
                ['Primeiro ganho', c.primeiroGanho || 'Ainda não: a meta é em até 30 dias'],
              ]} />
            </div>
          </section>
          <section className="painel" aria-labelledby="lado-projetos">
            <div className="painel__topo"><h2 className="painel__titulo" id="lado-projetos">Projetos</h2></div>
            <div className="painel__corpo">
              {dosProjetos.length ? (
                <ul className="ficha__lista">
                  {dosProjetos.map((x) => (
                    <li key={x.id}><a {...ir(`/clientes/${c.id}/projetos/${x.id}`)}>{x.nome}</a><span>{x.fase >= 5 ? 'No ar' : ETAPAS_HEPTA[x.fase][0]}</span></li>
                  ))}
                </ul>
              ) : (
                <p className="gaveta__nota">Nenhum projeto ainda.</p>
              )}
            </div>
          </section>
        </aside>
      </div>
      <input ref={arquivo} type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) anexar(c.id, f.name); e.target.value = ''; }} />
    </main>
  );
}
