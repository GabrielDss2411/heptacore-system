import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router';
import { Botao, CampoRotulado, Icone, Selo } from '@heptacore/componentes';
import { Abas } from '../../casca/Abas';
import { useAvisar } from '../../casca/AvisoFlutuante';
import { useIr } from '../../casca/navegar';
import { useSessao } from '../../casca/Sessao';
import { useCarteira } from '../../carteira/ProvedorDaCarteira';
import { focarQuemAbriu } from '../../carteira/Ficha';
import { ListaDeMateriais, TIPOS_DE_MATERIAL } from '../../carteira/ListaDeMateriais';
import { Dados, Historico, Marcos } from '../../carteira/partes';
import { ETAPAS_HEPTA, comDia, dois, situacaoDoProjeto } from '../../carteira/regras';
import type { Material } from '../../dados/tipos';
import { Janela } from '../../leads/Janelas';
import { dataCurta, dataDe } from '../../leads/regras';
import { useSuporte } from '../../suporte/ProvedorDoSuporte';
import { GavetaDoTicket } from '../../suporte/GavetaDoTicket';
import { TabelaDeTickets } from '../../suporte/TabelaDeTickets';
import { ordemDaFila } from '../../suporte/regras';

// Fluxo 13 · A página do projeto (2-especificacao/flows/13-projeto-do-cliente.md, 13.2 a 13.4): a migalha de volta, o
// título com a situação, as seis etapas do Método Hepta, as abas (Visão geral, Suporte e Treinamentos) e os dados do
// projeto ao lado, com as áreas do sistema. Abre no lugar da gaveta (RN-13.02). Os estados pelo endereço:
// /clientes/:id/projetos/:projeto, ?aba=suporte|treinamentos, ?ticket=TK-0005 e ?aba=treinamentos&novo=1.

type Aba = 'visao' | 'suporte' | 'treinamentos';
const ABAS: Aba[] = ['visao', 'suporte', 'treinamentos'];
const NOMES: Record<Aba, string> = { visao: 'Visão geral', suporte: 'Suporte', treinamentos: 'Treinamentos' };
const MATERIAL_VAZIO = { titulo: '', tipo: '' as Material['tipo'] | '', duracao: '', link: '' };

export function ProjetoPagina() {
  const { id = '', projeto: pid = '' } = useParams();
  const [busca, setBusca] = useSearchParams();
  const ir = useIr();
  const avisar = useAvisar();
  const { sessao } = useSessao();
  const { clientes, projetos, contratos, areas, treinamentos, adicionarMaterial, avancarProjeto, clienteRespondeu } = useCarteira();
  const { tickets, mudarSituacao, mudarUrgencia } = useSuporte();
  const c = clientes.find((x) => x.id === id);
  const x = projetos.find((p) => p.id === pid);
  const aba = (ABAS.includes(busca.get('aba') as Aba) ? busca.get('aba') : 'visao') as Aba;
  const [aberto, setAberto] = useState<string | null>(busca.get('ticket'));
  const [novo, setNovo] = useState(busca.get('novo') === '1');
  const [material, setMaterial] = useState(MATERIAL_VAZIO);
  const [erros, setErros] = useState<Partial<Record<keyof typeof MATERIAL_VAZIO, string>>>({});
  const quem = sessao?.nome ?? 'Victor';
  const errado = !!(c && x && x.cliente !== c.id);
  useEffect(() => { if (errado) avisar('Este projeto não é deste cliente.'); }, [errado]);
  useEffect(() => { document.title = x && c ? `${x.nome} · ${c.empresa} · HeptaCore` : 'Projeto não encontrado · Clientes · HeptaCore'; }, [x?.nome, c?.empresa]);

  // RN-13.07 · o projeto de outro cliente volta para a página do cliente
  if (errado) return <Navigate to={`/clientes/${id}?aba=projetos`} replace />;

  const mudar = (pares: Record<string, string>) => {
    const n = new URLSearchParams(busca);
    for (const [k, v] of Object.entries(pares)) if (v) n.set(k, v); else n.delete(k);
    setBusca(n, { replace: true });
  };
  const migalhas = (atual: string) => (
    <nav className="migalhas" aria-label="Você está em">
      <a {...ir('/clientes')}>Clientes</a>
      <Icone nome="chevron-direita" />
      {c && <><a {...ir(`/clientes/${c.id}?aba=projetos`)}>{c.empresa}</a><Icone nome="chevron-direita" /></>}
      <span aria-current="page">{atual}</span>
    </nav>
  );

  if (!c || !x) {
    return (
      <main className="pagina">
        {migalhas('Projeto não encontrado')}
        <div className="painel tabela__vazio">
          <strong>Não achamos este projeto</strong>
          <p>Volte para o cliente e abra o projeto pela aba Projetos.</p>
          <Botao tamanho="p" {...ir(c ? `/clientes/${c.id}?aba=projetos` : '/clientes')}>{c ? 'Ver os projetos do cliente' : 'Ver os clientes'}</Botao>
        </div>
      </main>
    );
  }

  const s = situacaoDoProjeto(x);
  const k = contratos.find((kk) => kk.cliente === c.id);
  const dosTickets = tickets.filter((t) => t.projeto === x.id).sort(ordemDaFila);
  const abertos = dosTickets.filter((t) => t.situacao !== 'concluido').length;
  const materiais = treinamentos(x.id);
  const t = aberto ? dosTickets.find((tt) => tt.codigo === aberto) : undefined;
  const aviso = s.atrasado ? `O prazo era ${comDia(dataDe(x.prazo)).toLowerCase()}. Combine a data nova com o cliente e anote o motivo no histórico.` : x.espera && x.fase < 5 ? `Esperando o cliente: ${x.espera}.` : '';

  const painel = (v: Aba, conteudo: ReactNode) => (
    <section className="registro__aba" role="tabpanel" id={'painel-' + v} aria-labelledby={'aba-' + v} hidden={aba !== v}>
      {aba === v && conteudo}
    </section>
  );
  const salvarMaterial = (e: FormEvent) => {
    e.preventDefault();
    const achados: typeof erros = {};
    if (material.titulo.trim().length < 3) achados.titulo = 'Escreva o título do material.';
    if (!material.tipo) achados.tipo = 'Escolha o tipo.';
    if (!/^https:\/\/\S+\.\S+/.test(material.link.trim())) achados.link = 'Cole o link do vídeo ou do arquivo, começando com https://.';
    setErros(achados);
    const primeiro = (['titulo', 'tipo', 'link'] as const).find((kk) => achados[kk]);
    if (primeiro) { setTimeout(() => document.getElementById('material-' + primeiro)?.focus()); return; }
    adicionarMaterial(x.id, { titulo: material.titulo.trim(), tipo: material.tipo as Material['tipo'], duracao: material.duracao.trim() || '—', link: material.link.trim() });
    setMaterial(MATERIAL_VAZIO);
    fecharNovo();
  };
  const fecharNovo = () => { setNovo(false); setErros({}); mudar({ novo: '' }); setTimeout(() => document.getElementById('adicionar-material')?.focus()); };

  return (
    <main className="pagina">
      {migalhas(x.nome)}
      {/* 13.2.1 · o cabeçalho: a situação, o nome, o cliente e as ações */}
      <div className="pagina__cabecalho registro__cabecalho">
        <div>
          <Selo className="registro__selo" tom={s.tom}>{s.nome}</Selo>
          <h1 className="pagina__titulo registro__titulo" tabIndex={-1}>{x.nome}</h1>
          <p className="pagina__texto">{c.empresa} · {x.tipo} · com {x.resp.nome}</p>
        </div>
        <div className="registro__acoes">
          {x.espera && x.fase < 5 && <Botao tamanho="p" onClick={() => clienteRespondeu(x.id)}>O cliente respondeu</Botao>}
          {/* 13.2.2 · avançar a etapa; na etapa 5, "Pôr no ar" */}
          {x.fase < 5 && (
            <Botao variante="principal" tamanho="p" iconeDepois="seta" onClick={() => avancarProjeto(x.id)}>
              {x.fase === 4 ? 'Pôr no ar' : `Avançar para ${ETAPAS_HEPTA[x.fase + 1][0]}`}
            </Botao>
          )}
        </div>
      </div>
      {/* as seis etapas do Método Hepta, com a atual marcada */}
      <section className="painel" aria-labelledby="titulo-etapas">
        <h2 className="visualmente-escondido" id="titulo-etapas">As seis etapas do Método Hepta</h2>
        <ol className="jornada jornada--seis">
          {ETAPAS_HEPTA.map(([nome], i) => (
            <li key={nome} className={'jornada__etapa' + (i < x.fase || (x.fase >= 5 && i === 5) ? ' jornada__etapa--feita' : i === x.fase ? ' jornada__etapa--atual' : '')} aria-current={i === x.fase ? 'step' : undefined}>
              <span className="jornada__numero">{dois(i + 1)}</span>
              <span className="jornada__nome">{nome}</span>
              <span className="jornada__quando">{i < x.fase ? 'Feita' : i === x.fase ? (x.fase >= 5 ? 'No ar' : 'Agora') : 'Depois'}</span>
            </li>
          ))}
        </ol>
      </section>
      <div className="registro">
        <div className="registro__principal painel">
          <div className="painel__topo">
            <Abas rotulo="As partes do projeto" escolhida={aba} aoEscolher={(v) => mudar({ aba: v === 'visao' ? '' : v })}
              abas={ABAS.map((v) => ({ valor: v, texto: NOMES[v], id: 'aba-' + v, controla: 'painel-' + v, quantidade: v === 'suporte' ? abertos : v === 'treinamentos' ? materiais.length : undefined }))} />
          </div>

          {painel('visao', <>
            {aviso && <p className="aviso registro__aviso">{aviso}</p>}
            <section className="registro__bloco" aria-labelledby="bloco-etapas">
              <h3 className="gaveta__rotulo" id="bloco-etapas">O que acontece em cada etapa</h3>
              <Marcos atual=" · agora" itens={ETAPAS_HEPTA.map(([nome, texto], i) => ({ estado: i < x.fase ? 'feito' : i === x.fase ? 'atual' : 'depois', quando: `${dois(i + 1)} · ${nome}`, texto }))} />
            </section>
            <section className="registro__bloco" aria-labelledby="bloco-historico">
              <h3 className="gaveta__rotulo" id="bloco-historico">Histórico</h3>
              <Historico itens={x.historico} />
            </section>
          </>)}

          {/* 13.3 · os tickets do projeto */}
          {painel('suporte', dosTickets.length ? (
            <TabelaDeTickets tickets={dosTickets} projetos={projetos} abrir={(kk) => { setAberto(kk); mudar({ ticket: kk }); }} />
          ) : (
            <div className="tabela__vazio"><strong>Nenhum ticket neste projeto</strong><p>Quando o cliente pedir algo pelo portal, o ticket aparece aqui e em Operações › Suporte.</p></div>
          ))}

          {/* 13.4 · os treinamentos do projeto */}
          {painel('treinamentos', <>
            <div className="registro__barra">
              <p className="gaveta__nota">Os vídeos e os manuais que o cliente vê no portal, em Treinamentos.</p>
              <Botao id="adicionar-material" tamanho="p" icone="mais" onClick={() => { setNovo(true); mudar({ novo: '1' }); }}>Adicionar material</Botao>
            </div>
            {materiais.length ? <ListaDeMateriais materiais={materiais} /> : (
              <div className="tabela__vazio"><strong>Nenhum material ainda</strong><p>Na etapa de Treinamento, adicione os vídeos e os manuais de cada parte do sistema.</p></div>
            )}
          </>)}
        </div>

        {/* os dados do projeto ao lado, com as áreas do sistema (RN-13.05) */}
        <aside className="registro__lado" aria-label="Os dados do projeto">
          <section className="painel" aria-labelledby="lado-dados">
            <div className="painel__topo"><h2 className="painel__titulo" id="lado-dados">Dados</h2></div>
            <div className="painel__corpo">
              <Dados pares={[
                ['Cliente', <a {...ir('/clientes/' + c.id)}>{c.empresa}</a>],
                ['Tipo', x.tipo],
                ['Responsável', x.resp.nome],
                ['Começou', dataCurta(dataDe(x.comecou))],
                [x.fase >= 5 ? 'No ar desde' : 'Prazo', x.fase >= 5 ? dataCurta(dataDe(x.noAr!)) : comDia(dataDe(x.prazo))],
                ['Contrato', k ? <a {...ir('/contratos?ficha=' + k.id)}>{k.numero}</a> : ''],
              ]} />
            </div>
          </section>
          <section className="painel" aria-labelledby="lado-areas">
            <div className="painel__topo"><h2 className="painel__titulo" id="lado-areas">Áreas do sistema</h2></div>
            <div className="painel__corpo">
              {areas(x.id).length ? (
                <ul className="ficha__lista">{areas(x.id).map((a) => <li key={a}><span>{a}</span></li>)}</ul>
              ) : <p className="gaveta__nota">Nenhuma área cadastrada.</p>}
              <p className="gaveta__nota projeto__dica">O cliente escolhe uma destas áreas ao abrir um ticket.</p>
            </div>
          </section>
        </aside>
      </div>

      <GavetaDoTicket ticket={t} projeto={x} cliente={c} editavel aoFechar={() => { const kk = aberto; setAberto(null); mudar({ ticket: '' }); focarQuemAbriu(kk); }}
        aoMudarSituacao={(st) => t && mudarSituacao(t.codigo, st, quem)} aoMudarUrgencia={(u) => t && mudarUrgencia(t.codigo, u, quem)} />

      {/* 13.4.2 · adicionar um material de treinamento */}
      <Janela id="material-titulo-janela" aberta={novo} aoFechar={fecharNovo} titulo="Adicionar material" texto={`Entra nos treinamentos de ${x.nome}, e o cliente vê no portal.`} acao="Adicionar" aoEnviar={salvarMaterial}>
        <div className="novo-lead__campos">
          <CampoRotulado rotulo="Título" id="material-titulo" data-foco-inicial="" value={material.titulo} erro={erros.titulo} placeholder="Como montar um orçamento"
            onChange={(e) => setMaterial({ ...material, titulo: e.target.value })} />
          <div className="janela__dupla">
            <CampoRotulado tipo="selecao" rotulo="Tipo" id="material-tipo" valor={material.tipo} erro={erros.tipo} aoMudar={(v) => setMaterial({ ...material, tipo: v as Material['tipo'] })}
              opcoes={Object.entries(TIPOS_DE_MATERIAL).map(([v, m]) => ({ valor: v, texto: m.nome, icone: m.icone }))} />
            <CampoRotulado rotulo="Duração ou páginas" id="material-duracao" value={material.duracao} placeholder="8 min" onChange={(e) => setMaterial({ ...material, duracao: e.target.value })} />
          </div>
          <CampoRotulado rotulo="Link" id="material-link" type="url" value={material.link} erro={erros.link} placeholder="https://" ajuda="O vídeo no YouTube (não listado) ou no Loom, ou o arquivo do manual."
            onChange={(e) => setMaterial({ ...material, link: e.target.value })} />
        </div>
      </Janela>
    </main>
  );
}
