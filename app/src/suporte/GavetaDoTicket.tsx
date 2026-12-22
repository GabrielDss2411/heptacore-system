import { BotaoIcone, Icone, Selecao, Selo } from '@heptacore/componentes';
import { Dialogo } from '../casca/Dialogo';
import { useIr } from '../casca/navegar';
import { Dados, Historico } from '../carteira/partes';
import type { Cliente, Projeto, SituacaoDoTicket, Ticket, Urgencia } from '../dados/tipos';
import { MOTIVOS, SITUACOES, URGENCIAS, quando } from './regras';
import { tamanhoLegivel } from '@heptacore/componentes';

// 15.3 e 15.4.2 · O ticket aberto, na gaveta: o código e o motivo no título, a descrição, as fotos, os dados e o histórico.
// Para a equipe (`editavel`), a situação e a urgência mudam pelas seleções do topo (RN-15.06 e RN-15.10); o cliente só lê.

type Props = {
  ticket: Ticket | undefined;
  projeto?: Projeto;
  cliente?: Cliente;
  editavel?: boolean;
  aoFechar: () => void;
  aoMudarSituacao?: (s: SituacaoDoTicket) => void;
  aoMudarUrgencia?: (u: Urgencia) => void;
};

export function GavetaDoTicket({ ticket: t, projeto, cliente, editavel, aoFechar, aoMudarSituacao, aoMudarUrgencia }: Props) {
  const ir = useIr();
  return (
    <Dialogo aberto={!!t} aoFechar={aoFechar} className="gaveta" rotuloId="ticket-titulo">
      {t && (
        <>
          <div className="gaveta__topo">
            <div>
              <Selo tom={SITUACOES[t.situacao].tom}>{SITUACOES[t.situacao].nome}</Selo>
              <h2 className="gaveta__titulo" id="ticket-titulo" tabIndex={-1} data-foco-inicial="">{t.codigo} · {MOTIVOS[t.motivo].nome}</h2>
              <p className="gaveta__subtitulo">{cliente ? `${cliente.empresa} · ` : ''}{projeto?.nome ?? ''} · aberto em {quando(t.abertoEm)}</p>
            </div>
            <BotaoIcone icone="fechar" rotulo="Fechar o ticket" onClick={aoFechar} />
          </div>
          {editavel && (
            <div className="gaveta__acoes ticket__acoes">
              <div className="gaveta__etapa">
                <span aria-hidden="true">Situação</span>
                <Selecao aria-label="Situação" tamanho="p" valor={t.situacao} aoMudar={(v) => aoMudarSituacao?.(v as SituacaoDoTicket)}
                  opcoes={Object.entries(SITUACOES).map(([v, s]) => ({ valor: v, texto: s.nome }))} />
              </div>
              <div className="gaveta__etapa">
                <span aria-hidden="true">Urgência</span>
                <Selecao aria-label="Urgência" tamanho="p" valor={t.urgencia} aoMudar={(v) => aoMudarUrgencia?.(v as Urgencia)}
                  opcoes={Object.entries(URGENCIAS).map(([v, u]) => ({ valor: v, texto: u.nome, detalhe: u.detalhe }))} />
              </div>
            </div>
          )}
          <div className="gaveta__corpo">
            <section className="gaveta__bloco" aria-labelledby="ticket-descricao-rotulo">
              <h3 className="gaveta__rotulo" id="ticket-descricao-rotulo">O pedido</h3>
              <p className="gaveta__nota">{t.descricao}</p>
            </section>
            {t.fotos.length > 0 && (
              <section className="gaveta__bloco" aria-labelledby="ticket-fotos-rotulo">
                <h3 className="gaveta__rotulo" id="ticket-fotos-rotulo">Fotos</h3>
                <ul className="ticket__fotos">
                  {t.fotos.map((f) => (
                    <li key={f.nome}>
                      {f.url ? (
                        <a href={f.url} target="_blank" rel="noopener"><img src={f.url} alt={f.nome} /><span className="visualmente-escondido"> (abre numa aba nova)</span></a>
                      ) : (
                        <span className="ticket__sem-foto"><Icone nome="foto" /></span>
                      )}
                      <span>{f.nome}<small>{tamanhoLegivel(f.tamanho)}</small></span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section className="gaveta__bloco" aria-labelledby="ticket-dados-rotulo">
              <h3 className="gaveta__rotulo" id="ticket-dados-rotulo">Dados</h3>
              <Dados pares={[
                ['Código', t.codigo],
                ['Cliente', cliente && editavel ? <a {...ir('/clientes/' + cliente.id)}>{cliente.empresa}</a> : ''],
                ['Projeto', projeto ? (editavel && cliente ? <a {...ir(`/clientes/${cliente.id}/projetos/${projeto.id}`)}>{projeto.nome}</a> : projeto.nome) : ''],
                ['Área', t.areaNova ? `${t.area} (área nova)` : t.area],
                ['Urgência', <Selo tom={URGENCIAS[t.urgencia].tom}>{URGENCIAS[t.urgencia].nome}</Selo>],
                ['Pedido por', t.quem],
              ]} />
            </section>
            <section className="gaveta__bloco" aria-labelledby="ticket-historico-rotulo">
              <h3 className="gaveta__rotulo" id="ticket-historico-rotulo">Histórico</h3>
              <Historico itens={t.historico} />
            </section>
          </div>
        </>
      )}
    </Dialogo>
  );
}
