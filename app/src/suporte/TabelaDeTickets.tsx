import { Selo } from '@heptacore/componentes';
import type { Cliente, Projeto, Ticket } from '../dados/tipos';
import { MOTIVOS, SITUACOES, URGENCIAS, quando } from './regras';

// A tabela dos tickets (15.2.2, 15.4.1 e 13.3.1): o código com o motivo e o começo da descrição, o cliente e o projeto
// (só na fila da equipe), a área, a urgência, a situação e quando foi aberto. O clique na linha abre o ticket.

type Props = {
  tickets: Ticket[];
  projetos: Projeto[];
  clientes?: Cliente[];
  /** A coluna do cliente e do projeto (a fila da equipe); a aba do projeto e o portal não precisam. */
  mostrarCliente?: boolean;
  mostrarProjeto?: boolean;
  abrir: (codigo: string) => void;
};

export function TabelaDeTickets({ tickets, projetos, clientes = [], mostrarCliente, mostrarProjeto, abrir }: Props) {
  const projeto = Object.fromEntries(projetos.map((p) => [p.id, p]));
  const cliente = Object.fromEntries(clientes.map((c) => [c.id, c]));
  const curto = (t: string) => (t.length > 90 ? t.slice(0, 88).trimEnd() + '…' : t);
  return (
    <div className="tabela">
      <table>
        <thead>
          <tr>
            <th scope="col">Ticket</th>
            {mostrarCliente && <th scope="col">Cliente</th>}
            {mostrarProjeto && <th scope="col">Projeto</th>}
            <th scope="col">Área</th>
            <th scope="col">Urgência</th>
            <th scope="col">Situação</th>
            <th scope="col">Aberto em</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t.codigo} data-linha="" onClick={(e) => !(e.target as HTMLElement).closest('a, button') && abrir(t.codigo)}>
              <td>
                <span className="tabela__principal">
                  <a href={'?ticket=' + t.codigo} data-abrir-ficha={t.codigo} onClick={(e) => { e.preventDefault(); abrir(t.codigo); }}>
                    {t.codigo} · {MOTIVOS[t.motivo].nome}
                  </a>
                  <span>{curto(t.descricao)}</span>
                </span>
              </td>
              {mostrarCliente && (
                <td><span className="tabela__principal"><strong>{cliente[t.cliente]?.empresa ?? ''}</strong><span>{projeto[t.projeto]?.nome ?? ''}</span></span></td>
              )}
              {mostrarProjeto && <td>{projeto[t.projeto]?.nome ?? ''}</td>}
              <td>{t.area}{t.areaNova && <span className="ticket__nova"> · nova</span>}</td>
              <td><Selo tom={URGENCIAS[t.urgencia].tom}>{URGENCIAS[t.urgencia].nome}</Selo></td>
              <td><Selo tom={SITUACOES[t.situacao].tom}>{SITUACOES[t.situacao].nome}</Selo></td>
              <td className="tabela__numero">{quando(t.abertoEm)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
