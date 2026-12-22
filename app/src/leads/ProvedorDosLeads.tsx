import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Outlet } from 'react-router';
import { useAvisar } from '../casca/AvisoFlutuante';
import { LEADS } from '../dados/leads';
import { TRIAGENS } from '../dados/triagens';
import type { Etapa, Lead } from '../dados/tipos';
import { GavetaDoLead } from './GavetaDoLead';
import { GavetaNovoLead, RASCUNHO_VAZIO, type Rascunho } from './GavetaNovoLead';
import { nomeParaComparar } from './contato';
import { classificar, temTriagem } from './triagem';
import { JanelaMarcado, JanelaPerdido, JanelaProposta, JanelaRemarcar } from './Janelas';
import { DO_CLOSER, ETAPAS, HOJE, NOMES, PESSOAS, dataCurta, dataLonga, quando, reais, somarDias, type LeadVivo } from './regras';

// Os leads do sistema e o que se faz com eles: mover de etapa, marcar como perdido, a gaveta do lead e as janelas que
// pedem um dado antes de mover (o dia e a nota do diagnóstico, RN-3.03; o motivo da perda, RN-3.04). Um provedor só para o
// funil, a lista, os diagnósticos e as propostas: o lead movido numa tela já aparece movido na outra.
// Na stack, cada ação vira uma chamada à API dos leads, e o estado volta da resposta.

export type TipoDeJanela = 'marcado' | 'perdido' | 'proposta' | 'remarcar';
type DadosDoMover = { diagnostico?: Lead['diagnostico']; nota?: LeadVivo['nota']; proposta?: Lead['proposta']; valor?: number; texto?: string; aviso?: string };

type ValorDosLeads = {
  leads: LeadVivo[];
  lead: (id: string) => LeadVivo | undefined;
  mover: (id: string, etapa: Etapa, dados?: DadosDoMover, quieto?: boolean) => void;
  perder: (id: string, motivo: string, obs: string, quieto?: boolean) => void;
  /** Move pela regra: algumas etapas pedem uma janela antes (o diagnóstico marcado pede o dia e a nota). */
  pedirMover: (id: string, etapa: Etapa | 'perdido') => void;
  abrirGaveta: (id: string) => void;
  abrirJanela: (tipo: TipoDeJanela, id: string, verificar?: boolean) => void;
  /** O lead confirmou a presença no diagnóstico (o reforço da véspera, playbook 5.4). */
  confirmar: (id: string, quieto?: boolean) => void;
  /** A falta (playbook 5.4): a primeira pede para remarcar; a segunda manda o lead para a nutrição. */
  faltou: (id: string, quieto?: boolean) => void;
  remarcar: (id: string, diagnostico: NonNullable<Lead['diagnostico']>, quieto?: boolean) => void;
  /** Liga a janela de registrar a proposta: ir para Proposta pede o valor, o dia e a opção. Só a tela de propostas liga. */
  usarJanelaDaProposta: (sim: boolean) => void;
  /** Abre a gaveta do novo lead (fluxo 10), com o que já foi digitado; o rascunho pode vir preenchido pelo endereço. */
  abrirNovo: (inicio?: Partial<Rascunho>, verificar?: boolean) => void;
  /** Cadastra o lead à mão (fluxo 10): ele entra no topo do funil e da lista. Devolve o id. */
  cadastrar: (r: Rascunho, quieto?: boolean) => string;
};

const Contexto = createContext<ValorDosLeads | null>(null);
// os leads do protótipo, com as respostas do quiz de quem chegou pelo site (src/dados/triagens.ts)
const copia = (): LeadVivo[] => JSON.parse(JSON.stringify(LEADS.map((l) => (TRIAGENS[l.id] ? { ...l, triagem: TRIAGENS[l.id] } : l))));
const agora = { ultima: 'Hoje, agora', ultimaEm: '2026-12-05T23:59' };

export function ProvedorDosLeads({ children }: { children?: ReactNode }) {
  const avisar = useAvisar();
  const [leads, setLeads] = useState<LeadVivo[]>(copia);
  const [gaveta, setGaveta] = useState<string | null>(null);
  const [janela, setJanela] = useState<{ tipo: TipoDeJanela; id: string; verificar?: boolean } | null>(null);
  const porId = useMemo(() => Object.fromEntries(leads.map((l) => [l.id, l])), [leads]);
  const lead = useCallback((id: string) => porId[id], [porId]);

  const mover = useCallback<ValorDosLeads['mover']>(
    (id, etapa, dados = {}, quieto) => {
      // o aviso sai antes da mudança, com o lead de agora: ele não pode ser chamado de dentro da atualização da lista
      const atual = porId[id];
      if (!atual) return;
      const prazo = atual.prazo || 'Proposta até ' + dataCurta(somarDias(HOJE, 7));
      avisar(
        dados.aviso ||
          (etapa === 'marcado' && dados.diagnostico
            ? `${atual.empresa} foi para Diagnóstico marcado. O ${dados.diagnostico.closer} recebeu a nota de passagem.`
            : etapa === 'feito'
              ? `${atual.empresa}: diagnóstico feito. A proposta fica para até ${prazo.replace('Proposta até ', '')}.`
              : `${atual.empresa} foi para ${NOMES[etapa]}.`),
        quieto,
      );
      setLeads((todos) => {
        const antigo = todos.find((x) => x.id === id);
        if (!antigo) return todos;
        const de = antigo.perdido ? 'perdido' : antigo.etapa;
        const l: LeadVivo = { ...antigo, etapa, tempo: 'agora', historico: [...antigo.historico] };
        delete l.perdido;
        if (etapa !== 'conversa') l.semResposta = undefined;
        if (dados.diagnostico) {
          l.diagnostico = dados.diagnostico;
          l.nota = dados.nota;
        }
        if (etapa !== 'marcado') l.remarcar = false;
        // o diagnóstico feito ganha o prazo da proposta: uma semana [A CONFIRMAR no playbook]
        if (etapa === 'feito' && !l.prazo) l.prazo = 'Proposta até ' + dataCurta(somarDias(HOJE, 7));
        if (dados.proposta) {
          l.proposta = dados.proposta;
          l.valor = dados.valor;
        }
        l.dono = DO_CLOSER.includes(etapa) ? PESSOAS[l.diagnostico?.closer ?? ''] || PESSOAS.Gabriel : PESSOAS.Victor;
        const texto =
          dados.texto ||
          (etapa === 'marcado' && dados.diagnostico
            ? `Diagnóstico marcado para ${quando(dados.diagnostico)}. Nota de passagem para o ${dados.diagnostico.closer} · Victor`
            : de === 'perdido'
              ? `Voltou para o funil, em ${NOMES[etapa]} · Victor`
              : `Foi para ${NOMES[etapa]} · Victor`);
        l.historico.unshift({ quando: 'Hoje, agora', texto });
        Object.assign(l, agora);
        l.novo = true;
        // o card movido vai para o topo da coluna
        return [l, ...todos.filter((x) => x.id !== id).map((x) => ({ ...x, novo: false }))];
      });
    },
    [avisar, porId],
  );

  const perder = useCallback<ValorDosLeads['perder']>(
    (id, motivo, obs, quieto) => {
      const atual = porId[id];
      if (!atual) return;
      avisar(`${atual.empresa} saiu do funil e volta para a retomada em ${dataLonga(somarDias(HOJE, 90))}.`, quieto);
      setLeads((todos) =>
        todos.map((antigo) => {
          if (antigo.id !== id) return antigo;
          const volta = somarDias(HOJE, 90);
          const l: LeadVivo = { ...antigo, historico: [...antigo.historico], ...agora };
          l.perdido = { etapa: l.etapa, motivo, data: dataCurta(HOJE), volta: dataLonga(volta), obs: obs || '' };
          l.historico.unshift({ quando: 'Hoje, agora', texto: `Perdido: ${motivo.toLowerCase()}${obs ? '. ' + obs : ''} · Victor` });
          return l;
        }),
      );
    },
    [avisar, porId],
  );

  // muda um lead só, com o histórico e a última atividade de agora
  const mudar = useCallback((id: string, f: (l: LeadVivo) => void) => {
    setLeads((todos) => todos.map((antigo) => {
      if (antigo.id !== id) return antigo;
      const l: LeadVivo = { ...antigo, historico: [...antigo.historico], ...agora };
      f(l);
      return l;
    }));
  }, []);

  const confirmar = useCallback<ValorDosLeads['confirmar']>((id, quieto) => {
    const l = porId[id];
    if (!l?.diagnostico) return;
    mudar(id, (x) => { x.confirmou = true; x.historico.unshift({ quando: 'Hoje, agora', texto: 'Confirmou a presença no diagnóstico · Victor' }); });
    avisar(`${l.empresa} confirmou o diagnóstico de ${quando(l.diagnostico)}.`, quieto);
  }, [porId, mudar, avisar]);

  const faltou = useCallback<ValorDosLeads['faltou']>((id, quieto) => {
    const l = porId[id];
    if (!l) return;
    const faltas = (l.faltas || 0) + 1;
    if (faltas >= 2) {
      mudar(id, (x) => { x.faltas = faltas; x.remarcar = false; });
      perder(id, 'Momento', 'Faltou duas vezes ao diagnóstico e foi para a nutrição.', true);
      avisar(`${l.empresa} faltou de novo e foi para a nutrição. Volta para a retomada em ${dataLonga(somarDias(HOJE, 90))}.`, quieto);
    } else {
      mudar(id, (x) => {
        x.faltas = faltas;
        x.remarcar = true;
        x.historico.unshift({ quando: 'Hoje, agora', texto: 'Faltou ao diagnóstico. Mandar o W10 e o E11, com o link para remarcar · Victor' });
      });
      avisar(`${l.empresa} foi para as faltas. Mande o WhatsApp e o link para remarcar ainda hoje.`, quieto);
    }
  }, [porId, mudar, perder, avisar]);

  const remarcar = useCallback<ValorDosLeads['remarcar']>((id, diagnostico, quieto) => {
    const l = porId[id];
    if (!l) return;
    mudar(id, (x) => {
      x.diagnostico = diagnostico;
      x.remarcar = false;
      x.confirmou = false; // a data nova pede a confirmação de novo
      x.historico.unshift({ quando: 'Hoje, agora', texto: `Diagnóstico remarcado para ${quando(diagnostico)}, com o ${diagnostico.closer} · Victor` });
      x.dono = PESSOAS[diagnostico.closer] || PESSOAS.Gabriel;
    });
    avisar(`${l.empresa}: diagnóstico remarcado para ${quando(diagnostico)}.`, quieto);
  }, [porId, mudar, avisar]);

  const [janelaDaProposta, usarJanelaDaProposta] = useState(false);

  // fluxo 10 · o novo lead: a gaveta e o rascunho, que fica guardado ao fechar (RN-10.07)
  const [novo, setNovo] = useState<{ aberto: boolean; verificar?: boolean }>({ aberto: false });
  const [rascunho, setRascunho] = useState<Rascunho>(RASCUNHO_VAZIO);
  const abrirNovo = useCallback<ValorDosLeads['abrirNovo']>((inicio, verificar) => {
    if (inicio) setRascunho((r) => ({ ...r, ...inicio }));
    setNovo({ aberto: true, verificar });
  }, []);
  const cadastrar = useCallback<ValorDosLeads['cadastrar']>((r, quieto) => {
    // o id sai do nome da empresa, com um número no fim quando já existe
    const base = nomeParaComparar(r.empresa).replace(/ /g, '-') || 'lead';
    let id = base;
    for (let n = 2; porId[id]; n++) id = base + '-' + n;
    const historico = [{ quando: 'Hoje, agora', texto: `Cadastrado à mão, em ${NOMES[r.etapa]}, pela origem ${r.origem} · Victor` }];
    if (r.nota) historico.unshift({ quando: 'Hoje, agora', texto: `Nota do cadastro: ${r.nota} · Victor` });
    const l: LeadVivo = {
      id, empresa: r.empresa, contato: r.contato, cargo: r.cargo, setor: r.setor, equipe: r.equipe, cidade: r.cidade, origem: r.origem,
      whatsapp: r.whatsapp || undefined, email: r.email || undefined, etapa: r.etapa,
      triagem: temTriagem(r.triagem) ? { ...r.triagem, resultado: classificar(r.equipe, r.triagem) ?? undefined } : undefined, tempo: 'agora', dono: PESSOAS[r.dono] || PESSOAS.Victor,
      historico, entrou: 'Hoje, agora', entrouEm: agora.ultimaEm, ...agora, novo: true,
    };
    setLeads((todos) => [l, ...todos.map((x) => ({ ...x, novo: false }))]);
    avisar(`${r.empresa} entrou no funil, em ${NOMES[r.etapa]}, com o ${l.dono.nome}.`, quieto);
    return id;
  }, [porId, avisar]);

  const abrirJanela = useCallback<ValorDosLeads['abrirJanela']>((tipo, id, verificar) => setJanela({ tipo, id, verificar }), []);
  const pedirMover = useCallback<ValorDosLeads['pedirMover']>(
    (id, etapa) => {
      const l = porId[id];
      if (!l) return;
      if (etapa === 'perdido') return abrirJanela('perdido', id);
      if (etapa === 'marcado' && (l.etapa !== 'marcado' || l.perdido)) return abrirJanela('marcado', id);
      if (etapa === 'proposta' && janelaDaProposta && !l.perdido && l.etapa !== 'proposta') return abrirJanela('proposta', id);
      if (etapa !== l.etapa || l.perdido) mover(id, etapa);
    },
    [porId, mover, abrirJanela, janelaDaProposta],
  );

  const fecharGaveta = () => {
    const id = gaveta;
    setGaveta(null);
    // o foco volta para o lead que abriu a gaveta
    setTimeout(() => document.querySelector<HTMLElement>(`[data-abrir-lead="${id}"]`)?.focus());
  };

  const valor: ValorDosLeads = { leads, lead, mover, perder, pedirMover, abrirGaveta: setGaveta, abrirJanela, confirmar, faltou, remarcar, usarJanelaDaProposta, abrirNovo, cadastrar };
  const leadDaJanela = janela ? porId[janela.id] : undefined;

  return (
    <Contexto.Provider value={valor}>
      {children ?? <Outlet />}
      <GavetaDoLead
        lead={gaveta ? porId[gaveta] : undefined}
        aoFechar={fecharGaveta}
        aoAvancar={(l) => pedirMover(l.id, ETAPAS[ETAPAS.indexOf(l.etapa) + 1])}
        aoMover={(l, etapa) => pedirMover(l.id, etapa)}
        aoPerder={(l) => abrirJanela('perdido', l.id)}
        aoReabrir={(l) => mover(l.id, l.perdido!.etapa as Etapa)}
      />
      <GavetaNovoLead
        aberta={novo.aberto}
        verificar={novo.verificar}
        rascunho={rascunho}
        mudar={setRascunho}
        leads={leads}
        aoFechar={() => setNovo({ aberto: false })}
        aoDescartar={() => { setRascunho(RASCUNHO_VAZIO); setNovo({ aberto: false }); }}
        aoAbrirLead={(id) => { setNovo({ aberto: false }); setGaveta(id); }}
        aoCadastrar={(r, outro) => {
          cadastrar(r);
          // "Cadastrar mais um" guarda a origem, o dono e a etapa, para a prospecção em sequência
          setRascunho(outro ? { ...RASCUNHO_VAZIO, origem: r.origem, dono: r.dono, etapa: r.etapa } : RASCUNHO_VAZIO);
          if (!outro) setNovo({ aberto: false });
        }}
      />
      <JanelaMarcado
        lead={janela?.tipo === 'marcado' ? leadDaJanela : undefined}
        verificar={janela?.verificar}
        aoFechar={() => setJanela(null)}
        aoMarcar={(l, diagnostico, nota) => {
          setJanela(null);
          mover(l.id, 'marcado', { diagnostico, nota: { texto: nota } as LeadVivo['nota'] });
        }}
      />
      <JanelaPerdido
        lead={janela?.tipo === 'perdido' ? leadDaJanela : undefined}
        verificar={janela?.verificar}
        aoFechar={() => setJanela(null)}
        aoPerder={(l, motivo, obs) => {
          setJanela(null);
          perder(l.id, motivo, obs);
        }}
      />
      <JanelaRemarcar
        lead={janela?.tipo === 'remarcar' ? leadDaJanela : undefined}
        verificar={janela?.verificar}
        aoFechar={() => setJanela(null)}
        aoRemarcar={(l, diagnostico) => {
          setJanela(null);
          remarcar(l.id, diagnostico);
        }}
      />
      <JanelaProposta
        lead={janela?.tipo === 'proposta' ? leadDaJanela : undefined}
        verificar={janela?.verificar}
        aoFechar={() => setJanela(null)}
        aoRegistrar={(l, valor, dia, opcao) => {
          setJanela(null);
          mover(l.id, 'proposta', {
            proposta: { data: dia, opcao },
            valor,
            texto: `Proposta apresentada: ${reais(valor)} (${opcao.toLowerCase()}) · ${l.dono.nome}`,
            aviso: `${l.empresa} foi para Proposta. O E14 vai hoje, e o W15 no dia 2.`,
          });
        }}
      />
    </Contexto.Provider>
  );
}

export function useLeads() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useLeads precisa do ProvedorDosLeads');
  return valor;
}

/** A tela de propostas liga a janela de registrar a proposta enquanto está aberta. */
export function useJanelaDaProposta() {
  const { usarJanelaDaProposta } = useLeads();
  useEffect(() => {
    usarJanelaDaProposta(true);
    return () => usarJanelaDaProposta(false);
  }, [usarJanelaDaProposta]);
}
