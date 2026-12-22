import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Outlet } from 'react-router';
import type { Foto } from '@heptacore/componentes';
import { useAvisar } from '../casca/AvisoFlutuante';
import { Carregando } from '../casca/Carregando';
import type { SituacaoDoTicket, Ticket, Urgencia } from '../dados/tipos';
import * as servidor from '../servidor/suporte';
import { AREA_NOVA, SITUACOES, URGENCIAS, quando, type PedidoDeTicket } from './regras';
import { emBrasilia } from '../servidor/datas';

// Os tickets do suporte (fluxo 15), num provedor só para o portal do cliente (15.1 e 15.4), Operações › Suporte (15.2 e
// 15.3) e a aba Suporte do projeto (13.3): o ticket aberto no portal já aparece na fila da equipe (RN-15.08).
// Os tickets vêm do Supabase (src/servidor/suporte.ts), e o provedor só abre depois do login (src/rotas.tsx). A mudança
// de situação e de urgência aparece na hora e é gravada em seguida; se o banco recusar, a fila volta ao que está gravado.

type ValorDoSuporte = {
  tickets: Ticket[];
  /** Abre o ticket. Devolve o ticket aberto, ou null quando não deu (a gaveta continua aberta, com o que foi preenchido). */
  criar: (p: PedidoDeTicket, fotos: Foto[]) => Promise<Ticket | null>;
  mudarSituacao: (codigo: string, s: SituacaoDoTicket, quem: string) => void;
  mudarUrgencia: (codigo: string, u: Urgencia, quem: string) => void;
};

const Contexto = createContext<ValorDoSuporte | null>(null);
const agora = () => { const b = emBrasilia(new Date()); return `${b.data}T${b.hora}`; };

export function ProvedorDoSuporte({ children }: { children?: ReactNode }) {
  const avisar = useAvisar();
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [falhou, setFalhou] = useState(false);
  const montado = useRef(true);
  // sem await: o servidor falso dos testes responde na mesma hora, e a tela já abre com os tickets
  const carregar = useCallback(() => {
    setFalhou(false);
    servidor.lerTickets().then(
      (t) => { if (montado.current) setTickets(t); },
      (e) => { console.error(e); if (montado.current) setFalhou(true); },
    );
  }, []);
  useEffect(() => {
    montado.current = true;
    carregar();
    return () => { montado.current = false; };
  }, [carregar]);
  const salvar = (gravando: Promise<void>) =>
    gravando.then(undefined, (e) => {
      console.error(e);
      avisar('Não deu para salvar no sistema. A fila voltou ao que está gravado.');
      carregar();
    });

  const criar: ValorDoSuporte['criar'] = (p, fotos) =>
    servidor.criarTicket(
      {
        projeto: p.projeto,
        urgencia: p.urgencia as Urgencia,
        motivo: p.motivo as ValorDoMotivo,
        area: p.area === AREA_NOVA ? p.areaNova.trim() : p.area,
        areaNova: p.area === AREA_NOVA,
        descricao: p.descricao.trim(),
      },
      fotos,
    ).then(
      ({ ticket, fotosPerdidas }) => {
        setTickets((l) => [ticket, ...(l ?? [])]);
        avisar(fotosPerdidas
          ? `Ticket ${ticket.codigo} aberto, mas ${fotosPerdidas === 1 ? 'uma foto não foi enviada' : `${fotosPerdidas} fotos não foram enviadas`}. Mande de novo pelo WhatsApp, se precisar.`
          : `Ticket ${ticket.codigo} aberto. A equipe da HeptaCore já recebeu.`);
        return ticket;
      },
      (e) => {
        console.error(e);
        avisar('Não deu para abrir o ticket. Confira a sua internet e envie de novo: o que você preencheu continua aqui.');
        return null;
      },
    );

  const mudar = (codigo: string, f: (t: Ticket) => Ticket) => setTickets((l) => (l ?? []).map((t) => (t.codigo === codigo ? f(t) : t)));
  const mudarSituacao: ValorDoSuporte['mudarSituacao'] = (codigo, s, quem) => {
    mudar(codigo, (t) => ({ ...t, situacao: s, historico: [{ quando: quando(agora()), texto: `Foi para ${SITUACOES[s].nome} · ${quem}` }, ...t.historico] }));
    avisar(`${codigo} foi para ${SITUACOES[s].nome}.`);
    salvar(servidor.mudarSituacao(codigo, s));
  };
  const mudarUrgencia: ValorDoSuporte['mudarUrgencia'] = (codigo, u, quem) => {
    mudar(codigo, (t) => ({ ...t, urgencia: u, historico: [{ quando: quando(agora()), texto: `A urgência mudou para ${URGENCIAS[u].nome} · ${quem}` }, ...t.historico] }));
    avisar(`A urgência do ${codigo} agora é ${URGENCIAS[u].nome}.`);
    salvar(servidor.mudarUrgencia(codigo, u));
  };

  if (!tickets) return <Carregando falhou={falhou} aoTentar={carregar} oque="os tickets" />;
  return <Contexto.Provider value={{ tickets, criar, mudarSituacao, mudarUrgencia }}>{children ?? <Outlet />}</Contexto.Provider>;
}

type ValorDoMotivo = servidor.TicketNovo['motivo'];

export function useSuporte() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useSuporte precisa do ProvedorDoSuporte');
  return valor;
}
