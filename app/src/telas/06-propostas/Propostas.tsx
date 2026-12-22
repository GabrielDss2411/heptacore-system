import { useSearchParams } from 'react-router';
import { Botao, Selo, type TomDoSelo } from '@heptacore/componentes';
import { useIr } from '../../casca/navegar';
import { Abas } from '../../casca/Abas';
import { CONTRATOS } from '../../dados/clientes';
import { useJanelaDaProposta, useLeads } from '../../leads/ProvedorDosLeads';
import { useEstadosDoEndereco } from '../../leads/estadosDoEndereco';
import { HOJE, dataCurta, dataDe, diaDaSemana, diasEntre, maiuscula, mil, reais, somarDias, type LeadVivo } from '../../leads/regras';

// Fluxo 6 · Propostas (2-especificacao/flows/06-propostas.md), do diagnóstico feito ao contrato (playbook 6.3 e 6.6).
// Para apresentar: o diagnóstico feito, com o prazo. Em aberto: apresentada, com o próximo passo do follow-up.
// Ganhas: o contrato assinado, que vira cliente. Perdidas: com o motivo e a retomada em 90 dias.
// Os estados pelo endereço: ?aba=, ?estado=vazio, ?gaveta= e ?registrar= (com &verificar=1).

type Visao = 'aberto' | 'afazer' | 'aceitas' | 'recusadas';
const PROPOSTAS: Record<Visao, (l: LeadVivo) => boolean> = {
  aberto: (l) => !l.perdido && l.etapa === 'proposta',
  afazer: (l) => !l.perdido && l.etapa === 'feito',
  aceitas: (l) => !l.perdido && l.etapa === 'ganho',
  recusadas: (l) => !!l.perdido && l.perdido.etapa === 'proposta',
};
const VAZIO: Record<Visao, [string, string]> = {
  aberto: ['Nenhuma proposta esperando a resposta', 'Depois da apresentação, a proposta aparece aqui, com o próximo passo do follow-up.'],
  afazer: ['Nenhuma proposta para apresentar', 'Cada diagnóstico feito traz uma proposta para apresentar, com o prazo.'],
  aceitas: ['Nenhuma proposta ganha ainda', 'O contrato assinado aparece aqui e vira cliente.'],
  recusadas: ['Nenhuma proposta perdida', 'A proposta perdida aparece aqui, com o motivo e a data da retomada.'],
};
const FOLLOW_UP: [number, string][] = [
  [0, 'E14 · a proposta e o plano de ação, por e-mail'],
  [2, 'W15 · "Conseguiu olhar com o sócio?"'],
  [4, 'E15 · o follow-up, por e-mail'],
  [7, 'A ligação: o que falta para decidir?'],
  [14, 'W17 e E16 · fechar a porta'],
];
// o contrato enviado e ainda sem assinatura (fluxo 9)
const contratoPendente = (l: LeadVivo) => CONTRATOS.find((k) => k.lead === l.id && k.estado === 'assinatura');

function proximoPasso(l: LeadVivo): [string, string] {
  const k = !l.perdido && contratoPendente(l);
  if (k) return ['Contrato enviado · aguardando a assinatura', `Enviado em ${dataCurta(dataDe(k.enviado))}. Se não assinar em 2 dias, ligue e pergunte o que falta.`];
  if (l.perdido) return [`Retomada em ${l.perdido.volta}`, `Perdida em ${l.perdido.data}`];
  if (l.etapa === 'feito') return [l.prazo ? l.prazo.replace('Proposta até', 'Apresentar até') : 'Apresentar a proposta', 'O plano vai por escrito (E13) um dia antes'];
  if (l.etapa === 'ganho') return [l.assinado ? `Assinada em ${dataCurta(dataDe(l.assinado))}` : 'Contrato assinado', 'Virou cliente: o CS assume'];
  if (!l.proposta) return ['Registrar a apresentação', ''];
  const dia = diasEntre(dataDe(l.proposta.data), HOJE);
  const passo = FOLLOW_UP.find(([d]) => d >= dia);
  if (!passo) return ['Passou do dia 14', 'Sem resposta: marque como perdida'];
  const d = somarDias(dataDe(l.proposta.data), passo[0]);
  return [passo[0] === dia ? `Hoje · dia ${dia}` : `${maiuscula(diaDaSemana(d))} · dia ${passo[0]}`, passo[1]];
}
function situacao(l: LeadVivo): [TomDoSelo, string] {
  if (l.perdido) return ['neutro', 'Perdida · ' + l.perdido.motivo];
  if (l.etapa === 'feito') return ['meio', 'Para apresentar'];
  if (l.etapa === 'ganho') return ['ganho', 'Ganha'];
  if (contratoPendente(l)) return ['inicio', 'Aceita · contrato enviado'];
  return ['fim', 'Esperando a resposta'];
}

export function Propostas() {
  const [busca, setBusca] = useSearchParams();
  const ir = useIr();
  const { leads: todos, abrirGaveta, abrirJanela } = useLeads();
  useJanelaDaProposta();
  useEstadosDoEndereco();
  const leads = busca.get('estado') === 'vazio' ? [] : todos;
  const visao = (['aberto', 'afazer', 'aceitas', 'recusadas'].includes(busca.get('aba') ?? '') ? busca.get('aba') : 'aberto') as Visao;
  const escolher = (v: string) => {
    const nova = new URLSearchParams(busca);
    if (v === 'aberto') nova.delete('aba'); else nova.set('aba', v);
    setBusca(nova, { replace: true });
  };

  const data = (l: LeadVivo) => l.proposta?.data || l.diagnostico?.data || '';
  const vistos = leads.filter(PROPOSTAS[visao]).sort((a, b) => data(a).localeCompare(data(b)) * (visao === 'afazer' ? 1 : -1));
  const soma = (lista: LeadVivo[]) => lista.reduce((s, l) => s + (l.valor || 0), 0);
  const afazer = leads.filter(PROPOSTAS.afazer), aberto = leads.filter(PROPOSTAS.aberto), aceitas = leads.filter(PROPOSTAS.aceitas), recusadas = leads.filter(PROPOSTAS.recusadas);
  const prazos = afazer.map((l) => l.prazo).filter(Boolean).sort() as string[];
  const apresentadas = aberto.length + aceitas.length + recusadas.length;
  const NUMEROS = [
    { rotulo: 'Para apresentar', valor: <>{afazer.length}</>, detalhe: prazos.length ? prazos[0].replace('Proposta até', 'A próxima até') : 'Nenhuma com prazo' },
    { rotulo: 'Em aberto', valor: <>{mil(soma(aberto))}</>, detalhe: `${aberto.length} esperando a resposta` },
    { rotulo: 'Ganhas', valor: <>{mil(soma(aceitas))}</>, detalhe: `${aceitas.length} ${aceitas.length === 1 ? 'contrato assinado' : 'contratos assinados'}` },
    { rotulo: 'Taxa de aceite', valor: <>{apresentadas ? Math.round((aceitas.length / apresentadas) * 100) : 0}<small>%</small></>, detalhe: `${aceitas.length} de ${apresentadas} propostas apresentadas` },
  ];

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Propostas</h1>
          <p className="pagina__texto">Do diagnóstico feito ao contrato: as propostas para apresentar, as que esperam a resposta e as que já se decidiram.</p>
        </div>
      </div>
      {/* 6.1.1 · os números das propostas */}
      {leads.length > 0 && (
        <section className="painel" aria-labelledby="titulo-numeros">
          <h2 className="visualmente-escondido" id="titulo-numeros">Os números das propostas</h2>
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
      <section className="painel" aria-labelledby="titulo-propostas">
        <div className="painel__topo">
          <h2 className="visualmente-escondido" id="titulo-propostas">A lista das propostas</h2>
          {leads.length > 0 && (
            <>
              {/* 6.1.2 · as abas */}
              <Abas rotulo="As propostas por situação" escolhida={visao} aoEscolher={escolher}
                abas={(['aberto', 'afazer', 'aceitas', 'recusadas'] as Visao[]).map((v) => ({ valor: v, texto: { aberto: 'Em aberto', afazer: 'Para apresentar', aceitas: 'Ganhas', recusadas: 'Perdidas' }[v], quantidade: leads.filter(PROPOSTAS[v]).length }))} />
              <span className="painel__detalhe">A proposta é sempre apresentada ao vivo, e nunca só enviada.</span>
            </>
          )}
        </div>
        {leads.length === 0 ? (
          <div className="tabela__vazio"><strong>Nenhuma proposta ainda</strong><p>Depois de cada diagnóstico feito, a proposta para apresentar aparece aqui, com o prazo.</p></div>
        ) : (
          <div className="tabela">
            <table>
              <thead>
                <tr>
                  <th scope="col">Lead</th>
                  <th scope="col" className="tabela__numero">Valor</th>
                  <th scope="col">Apresentada</th>
                  <th scope="col">Situação</th>
                  <th scope="col">Próximo passo</th>
                  <th scope="col">Dono</th>
                </tr>
              </thead>
              <tbody>
                {vistos.map((l) => {
                  const [tom, texto] = situacao(l);
                  const [titulo, detalhe] = proximoPasso(l);
                  const k = !l.perdido && contratoPendente(l);
                  return (
                    <tr key={l.id} data-linha="" onClick={(e) => !(e.target as HTMLElement).closest('a, button') && abrirGaveta(l.id)}>
                      <td><span className="tabela__principal"><a href="#" data-abrir-lead={l.id} onClick={(e) => { e.preventDefault(); abrirGaveta(l.id); }}>{l.empresa}</a><span>{l.contato}, {l.cargo}</span></span></td>
                      <td className="tabela__numero"><span className="tabela__principal tabela__principal--direita"><strong>{l.valor ? reais(l.valor) : '—'}</strong><span>{l.proposta?.opcao || (l.etapa === 'feito' ? 'A definir' : '')}</span></span></td>
                      <td>{l.proposta ? dataCurta(dataDe(l.proposta.data)) : '—'}</td>
                      <td><Selo tom={tom}>{texto}</Selo></td>
                      <td>
                        <span className="tabela__passo">
                          <strong>{titulo}</strong>
                          <span>{detalhe}</span>
                          {l.etapa === 'feito' && !l.perdido && <Botao tamanho="p" onClick={() => abrirJanela('proposta', l.id)}>Registrar a proposta</Botao>}
                          {k && <a className="tabela__link" {...ir('/contratos?ficha=' + k.id)}>Ver o contrato</a>}
                          {l.etapa === 'ganho' && !l.perdido && <a className="tabela__link" {...ir('/clientes/' + l.id)}>Ver o cliente</a>}
                        </span>
                      </td>
                      <td><span className="avatar avatar--p" role="img" title={l.dono.nome} aria-label={'Dono: ' + l.dono.nome}>{l.dono.ini}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {vistos.length === 0 && <div className="tabela__vazio"><strong>{VAZIO[visao][0]}</strong><p>{VAZIO[visao][1]}</p></div>}
          </div>
        )}
      </section>
    </main>
  );
}
