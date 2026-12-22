import { useSearchParams } from 'react-router';
import { Botao, BotaoTexto, Icone, Selo } from '@heptacore/componentes';
import { Abas } from '../../casca/Abas';
import { useIr } from '../../casca/navegar';
import { useLeads } from '../../leads/ProvedorDosLeads';
import { useEstadosDoEndereco } from '../../leads/estadosDoEndereco';
import { HOJE, PESSOAS, dataDe, diaDaSemana, diasEntre, distancia, hora, maiuscula, seloDoLead, somarDias, type LeadVivo } from '../../leads/regras';

// Fluxo 5 · Diagnósticos, a agenda do closer (2-especificacao/flows/05-diagnosticos.md). Persona: P1.
// Próximos: marcados e sem falta para remarcar. Faltas: os que faltaram e esperam a data nova, e os que foram para a nutrição
// depois de duas faltas. Feitos: os que passaram do diagnóstico, com a etapa em que estão agora (playbook 6.2 e 5.4).
// Os estados pelo endereço: ?aba=, ?estado=vazio, ?gaveta=, ?feito=, ?faltou=, ?confirmou= e ?remarcar= (com &verificar=1).

type Visao = 'proximos' | 'faltas' | 'feitos';
const passouDoDiagnostico = (l: LeadVivo) =>
  !!l.diagnostico && (l.perdido ? ['feito', 'proposta'].includes(l.perdido.etapa) : ['feito', 'proposta', 'ganho'].includes(l.etapa));
const AGENDA: Record<Visao, (l: LeadVivo) => boolean> = {
  proximos: (l) => !l.perdido && l.etapa === 'marcado' && !l.remarcar && !!l.diagnostico,
  faltas: (l) => (!l.perdido && l.etapa === 'marcado' && !!l.remarcar) || (!!l.perdido && (l.faltas ?? 0) >= 2),
  feitos: passouDoDiagnostico,
};
const VAZIO: Record<Visao, [string, string]> = {
  proximos: ['Nenhum diagnóstico marcado', 'Quando o SDR marcar a conversa no funil, ela aparece aqui, com a nota de passagem.'],
  faltas: ['Nenhuma falta para remarcar', 'Quem faltar recebe o WhatsApp dos 10 minutos e o link para remarcar, e aparece aqui.'],
  feitos: ['Nenhum diagnóstico feito ainda', 'Os diagnósticos marcados como feitos aparecem aqui, com a etapa em que o lead está agora.'],
};

// o reforço triplo (playbook 5.4): a confirmação no agendamento, o lembrete da véspera pedindo resposta e o de 1 hora antes.
// A véspera é o dia útil antes da conversa. Depois dela, sem a resposta, o diagnóstico pede uma ligação.
function vespera(l: LeadVivo) {
  let v = somarDias(dataDe(l.diagnostico!.data), -1);
  while (v.getDay() === 0 || v.getDay() === 6) v = somarDias(v, -1);
  return v;
}
const confirmacao = (l: LeadVivo) => (l.confirmou ? 'confirmou' : diasEntre(vespera(l), HOJE) >= 0 ? 'sem-resposta' : 'antes');

function Confirmacao({ l }: { l: LeadVivo }) {
  const c = confirmacao(l);
  const passo = (estado: string, texto: string) => <li className={'confirmacao__passo confirmacao__passo--' + estado}>{texto}</li>;
  return (
    <ol className="confirmacao" aria-label="A confirmação do diagnóstico">
      {passo('feito', 'Confirmado no agendamento')}
      {c === 'confirmou' ? passo('feito', 'Confirmou na véspera')
        : c === 'sem-resposta' ? passo('alerta', `Sem resposta ao lembrete de ${diaDaSemana(vespera(l))} · ligue antes da conversa`)
        : passo('depois', `Lembrete da véspera · ${diaDaSemana(vespera(l))}`)}
      {passo('depois', '1 hora antes · automático')}
    </ol>
  );
}

export function Diagnosticos() {
  const [busca, setBusca] = useSearchParams();
  const ir = useIr();
  const { leads: todos, abrirGaveta, abrirJanela, mover, faltou, confirmar } = useLeads();
  useEstadosDoEndereco();
  const leads = busca.get('estado') === 'vazio' ? [] : todos;
  const visao = (['proximos', 'faltas', 'feitos'].includes(busca.get('aba') ?? '') ? busca.get('aba') : 'proximos') as Visao;
  const escolher = (v: string) => {
    const nova = new URLSearchParams(busca);
    if (v === 'proximos') nova.delete('aba'); else nova.set('aba', v);
    setBusca(nova, { replace: true });
  };

  const vistos = leads.filter(AGENDA[visao]);
  const chave = (l: LeadVivo) => l.diagnostico!.data + l.diagnostico!.hora;
  vistos.sort((a, b) => chave(a).localeCompare(chave(b)) * (visao === 'proximos' ? 1 : -1));
  const dias: { d: string; itens: LeadVivo[] }[] = [];
  vistos.forEach((l) => {
    const d = l.diagnostico!.data;
    if (!dias.length || dias.at(-1)!.d !== d) dias.push({ d, itens: [] });
    dias.at(-1)!.itens.push(l);
  });

  // os números: os próximos 7 dias, as faltas para remarcar, os feitos em 30 dias e o comparecimento
  const proximos = leads.filter(AGENDA.proximos);
  const semana = proximos.filter((l) => diasEntre(HOJE, dataDe(l.diagnostico!.data)) <= 7).length;
  const remarcar = leads.filter((l) => !l.perdido && l.etapa === 'marcado' && l.remarcar);
  const feitos = leads.filter(passouDoDiagnostico).filter((l) => diasEntre(dataDe(l.diagnostico!.data), HOJE) <= 30);
  const faltas = leads.filter((l) => l.faltas && l.diagnostico && diasEntre(dataDe(l.diagnostico.data), HOJE) <= 30).reduce((s, l) => s + (l.faltas ?? 0), 0);
  const taxa = feitos.length + faltas ? Math.round((feitos.length / (feitos.length + faltas)) * 100) : 0;
  const semConfirmar = proximos.filter((l) => confirmacao(l) === 'sem-resposta').length;
  const NUMEROS = [
    { rotulo: 'Próximos', valor: <>{proximos.length}</>, detalhe: `${semana} nos próximos 7 dias` + (semConfirmar ? ` · ${semConfirmar} sem confirmação` : '') },
    { rotulo: 'Para remarcar', valor: <>{remarcar.length}</>, detalhe: remarcar.length ? 'Remarque no mesmo dia da falta' : 'Nenhuma falta esperando' },
    { rotulo: 'Feitos em 30 dias', valor: <>{feitos.length}</>, detalhe: `${faltas} ${faltas === 1 ? 'falta' : 'faltas'} no mesmo período` },
    { rotulo: 'Comparecimento', valor: <>{taxa}<small>%</small></>, detalhe: `${feitos.length} de ${feitos.length + faltas} conversas aconteceram` },
  ];

  const Situacao = ({ l }: { l: LeadVivo }) => {
    if (visao === 'proximos')
      return (
        <>
          {!!l.faltas && <Selo>Segunda tentativa</Selo>}
          {confirmacao(l) === 'sem-resposta' && <Botao variante="principal" tamanho="p" onClick={() => confirmar(l.id)}>Confirmou</Botao>}
          <Botao tamanho="p" onClick={() => mover(l.id, 'feito')}>Feito</Botao>
          <BotaoTexto className="agenda__faltou" onClick={() => faltou(l.id)}>Faltou</BotaoTexto>
        </>
      );
    if (visao === 'faltas')
      return l.perdido ? <Selo>Duas faltas · na nutrição</Selo> : (
        <>
          <Selo tom="alerta">Faltou{(l.faltas ?? 0) > 1 ? ` ${l.faltas} vezes` : ''}</Selo>
          <Botao variante="principal" tamanho="p" onClick={() => abrirJanela('remarcar', l.id)}>Remarcar</Botao>
        </>
      );
    const selo = seloDoLead(l);
    return (
      <>
        <Selo tom={selo.tom}>{selo.texto}</Selo>
        {!l.perdido && l.etapa === 'feito' && l.prazo && <span className="agenda__prazo">{l.prazo}</span>}
      </>
    );
  };

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Diagnósticos</h1>
          <p className="pagina__texto">As conversas de 30 a 45 minutos com o closer: as próximas, as faltas para remarcar e as que já aconteceram.</p>
        </div>
      </div>
      {/* 5.1.1 · os números da agenda */}
      {leads.length > 0 && (
        <section className="painel" aria-labelledby="titulo-numeros">
          <h2 className="visualmente-escondido" id="titulo-numeros">Os números dos diagnósticos</h2>
          <div className="numeros">
            {NUMEROS.map((n) => (
              <div className="numeros__item" key={n.rotulo}>
                <span className="numeros__rotulo">{n.rotulo}</span>
                <span className="numeros__valor">{n.valor}</span>
                <span className="numeros__comparacao">{n.detalhe}</span>
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="painel" aria-labelledby="titulo-agenda">
        <div className="painel__topo">
          <h2 className="visualmente-escondido" id="titulo-agenda">A agenda dos diagnósticos</h2>
          {leads.length > 0 && (
            <>
              {/* 5.1.2 · as abas: os próximos, as faltas e os feitos */}
              <Abas rotulo="Os diagnósticos por situação" escolhida={visao} aoEscolher={escolher}
                abas={(['proximos', 'faltas', 'feitos'] as Visao[]).map((v) => ({ valor: v, texto: { proximos: 'Próximos', faltas: 'Faltas', feitos: 'Feitos' }[v], quantidade: leads.filter(AGENDA[v]).length }))} />
              <span className="painel__detalhe">Ninguém sai do diagnóstico sem a próxima conversa marcada.</span>
            </>
          )}
        </div>
        {leads.length === 0 ? (
          <div className="tabela__vazio">
            <strong>Nenhum diagnóstico ainda</strong>
            <p>Os diagnósticos aparecem aqui quando o SDR marca a conversa no funil, com a nota de passagem para o closer.</p>
            <Botao tamanho="p" {...ir('/funil')}>Abrir o funil</Botao>
          </div>
        ) : (
          <>
            {/* 5.1.1 · a agenda, um bloco por dia */}
            <div className="agenda">
              {dias.map(({ d, itens }) => (
                <section className="agenda__dia" key={d}>
                  <h3 className="agenda__data">{maiuscula(diaDaSemana(dataDe(d)))} <span>{distancia(dataDe(d))}</span></h3>
                  <ul className="agenda__lista">
                    {itens.map((l) => {
                      const closer = PESSOAS[l.diagnostico!.closer] || PESSOAS.Gabriel;
                      return (
                        <li className="agenda__item" key={l.id} data-linha="" onClick={(e) => !(e.target as HTMLElement).closest('a, button') && abrirGaveta(l.id)}>
                          <div className="agenda__hora"><strong>{hora(l.diagnostico!.hora)}</strong><span>45 min</span></div>
                          <div className="agenda__lead">
                            <a className="agenda__nome" href="#" data-abrir-lead={l.id} onClick={(e) => { e.preventDefault(); abrirGaveta(l.id); }}>{l.empresa}</a>
                            <span className="agenda__detalhe">{l.contato}, {l.cargo} · {l.setor} · {l.equipe} pessoas</span>
                            <span className="agenda__meta">
                              <span className="avatar avatar--p" role="img" title={closer.nome} aria-label={'Closer: ' + closer.nome}>{closer.ini}</span>
                              <span>com o {closer.nome}</span>
                              {/* a nota importa antes da conversa: nos feitos, ela sai da linha e continua na gaveta */}
                              {visao !== 'feitos' && !l.perdido && (
                                <span className="agenda__nota">{l.nota ? <><Icone nome="documento" />Nota de passagem pronta</> : <Selo tom="alerta">Sem a nota de passagem</Selo>}</span>
                              )}
                            </span>
                            {visao === 'proximos' && <Confirmacao l={l} />}
                          </div>
                          <div className="agenda__situacao"><Situacao l={l} /></div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
            {vistos.length === 0 && <div className="tabela__vazio"><strong>{VAZIO[visao][0]}</strong><p>{VAZIO[visao][1]}</p></div>}
          </>
        )}
      </section>
    </main>
  );
}
