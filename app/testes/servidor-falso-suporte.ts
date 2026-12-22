import { vi } from 'vitest';
import type { Foto } from '@heptacore/componentes';
import { CLIENTES, PROJETOS } from '../src/dados/clientes';
import { TICKETS } from '../src/dados/tickets';
import type { Ticket } from '../src/dados/tipos';
import type { TicketNovo } from '../src/servidor/suporte';
import { emBrasilia } from '../src/servidor/datas';
import { URGENCIAS, quando } from '../src/suporte/regras';
import { naHora } from './na-hora';

// O suporte dos testes, no lugar do src/servidor/suporte.ts: os tickets de exemplo (src/dados/tickets.ts), uma cópia nova
// a cada tela aberta. O ticket novo ganha o código seguinte e quem abriu é o contato do cliente do projeto, como o banco faz.
let tickets: Ticket[] = [];

export const lerTickets = vi.fn((): Promise<Ticket[]> => {
  tickets = JSON.parse(JSON.stringify(TICKETS));
  return naHora(JSON.parse(JSON.stringify(tickets)));
});

export const criarTicket = vi.fn((novo: TicketNovo, fotos: Foto[]): Promise<{ ticket: Ticket; fotosPerdidas: number }> => {
  const cliente = PROJETOS.find((p) => p.id === novo.projeto)?.cliente ?? '';
  const quem = CLIENTES.find((c) => c.id === cliente)?.contato ?? '';
  const numero = Math.max(0, ...tickets.map((t) => Number(t.codigo.slice(3)))) + 1;
  const b = emBrasilia(new Date());
  const abertoEm = `${b.data}T${b.hora}`;
  const ticket: Ticket = {
    codigo: 'TK-' + String(numero).padStart(4, '0'),
    projeto: novo.projeto,
    cliente,
    urgencia: novo.urgencia,
    motivo: novo.motivo,
    area: novo.area,
    areaNova: novo.areaNova,
    descricao: novo.descricao,
    fotos: fotos.map((f) => ({ nome: f.nome, tamanho: f.tamanho, url: f.url })),
    situacao: 'aberto',
    abertoEm,
    quem,
    historico: [{ quando: quando(abertoEm), texto: `Ticket aberto por ${quem}, com a urgência ${URGENCIAS[novo.urgencia].nome}` }],
  };
  tickets = [ticket, ...tickets];
  return naHora({ ticket, fotosPerdidas: 0 });
});
export const mudarSituacao = vi.fn((..._: unknown[]) => naHora<void>(undefined));
export const mudarUrgencia = vi.fn((..._: unknown[]) => naHora<void>(undefined));
