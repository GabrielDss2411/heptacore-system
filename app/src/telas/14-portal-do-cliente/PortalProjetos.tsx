import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { Aviso, Selo } from '@heptacore/componentes';
import { usePortal } from '../../casca/Portal';
import { useIr } from '../../casca/navegar';
import { useCarteira } from '../../carteira/ProvedorDaCarteira';
import { Hepta, Historico } from '../../carteira/partes';
import { ETAPAS_HEPTA, situacaoParaCliente } from '../../carteira/regras';
import { SITUACOES_DO_BOLETO, boletosDe } from '../../carteira/boletos';
import { dataCurta, dataDe, reais } from '../../leads/regras';
import { useSuporte } from '../../suporte/ProvedorDoSuporte';

// Fluxo 14 · O portal do cliente, 14.1 (2-especificacao/flows/14-portal-do-cliente.md): o início do portal, com o progresso
// de cada projeto (as seis etapas, o prazo com as palavras do cliente e as últimas novidades), o aviso do que espera o
// cliente e, ao lado, o próximo boleto e os tickets em aberto. Os estados pelo endereço: ?cliente= e ?estado=vazio.

export function PortalProjetos() {
  const [busca] = useSearchParams();
  const ir = useIr();
  const { cliente: c, nome } = usePortal();
  const { projetos, contratos } = useCarteira();
  const { tickets } = useSuporte();
  const dele = busca.get('estado') === 'vazio' ? [] : projetos.filter((x) => x.cliente === c.id).sort((a, b) => Number(a.fase >= 5) - Number(b.fase >= 5) || a.prazo.localeCompare(b.prazo));
  const proximo = boletosDe(contratos.filter((k) => k.cliente === c.id)).find((b) => b.situacao === 'vencido' || b.situacao === 'aberto');
  const emAberto = tickets.filter((t) => t.cliente === c.id && t.situacao !== 'concluido');
  useEffect(() => { document.title = `Projetos · ${c.empresa} · HeptaCore`; }, [c.empresa]);

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Olá, {nome}</h1>
          <p className="pagina__texto">{c.empresa} · como estão os seus projetos com a HeptaCore.</p>
        </div>
      </div>
      <div className="registro">
        <div className="registro__principal portal__projetos">
          {dele.length === 0 && (
            <div className="painel tabela__vazio">
              <strong>Seu primeiro projeto aparece aqui</strong>
              <p>Quando o contrato for assinado, você acompanha aqui cada etapa, o prazo e as novidades.</p>
            </div>
          )}
          {/* 14.1.1 · um bloco por projeto */}
          {dele.map((x) => {
            const s = situacaoParaCliente(x);
            const etapa = ETAPAS_HEPTA[Math.min(x.fase, 5)];
            return (
              <section key={x.id} className="painel" aria-labelledby={'projeto-' + x.id}>
                <div className="painel__topo">
                  <div>
                    <h2 className="painel__titulo" id={'projeto-' + x.id}>{x.nome}</h2>
                    <p className="painel__detalhe">{x.tipo}</p>
                  </div>
                  <Selo tom={s.tom}>{s.nome}</Selo>
                </div>
                <div className="painel__corpo portal__projeto">
                  {/* 14.1.2 · o que falta do cliente, em destaque */}
                  {x.espera && x.fase < 5 && (
                    <Aviso titulo="Esperando você">Para o projeto seguir, falta: {x.espera.charAt(0).toLowerCase() + x.espera.slice(1)}.</Aviso>
                  )}
                  <div className="portal__etapa">
                    <Hepta projeto={x} />
                    <p>{x.fase >= 5 ? 'O sistema está no ar. Agora medimos com você se a dor diminuiu.' : etapa[1]}</p>
                  </div>
                  <div>
                    <h3 className="gaveta__rotulo">As últimas novidades</h3>
                    <Historico itens={x.historico.slice(0, 3)} />
                  </div>
                </div>
              </section>
            );
          })}
        </div>
        {/* 14.1.3 · o resumo ao lado: o próximo boleto e os tickets em aberto */}
        <aside className="registro__lado" aria-label="O resumo">
          <section className="painel" aria-labelledby="lado-boleto">
            <div className="painel__topo">
              <h2 className="painel__titulo" id="lado-boleto">Próximo boleto</h2>
              <a className="tabela__link" {...ir('/portal/financeiro')}>Ver o financeiro</a>
            </div>
            <div className="painel__corpo">
              {proximo ? (
                <div className="portal__resumo">
                  <strong>{reais(proximo.valor)}</strong>
                  <span>{proximo.parcela} · vence em {dataCurta(dataDe(proximo.vence!))}</span>
                  <Selo tom={SITUACOES_DO_BOLETO[proximo.situacao].tom}>{SITUACOES_DO_BOLETO[proximo.situacao].nome(proximo)}</Selo>
                </div>
              ) : (
                <p className="gaveta__nota">Nenhum boleto em aberto agora.</p>
              )}
            </div>
          </section>
          <section className="painel" aria-labelledby="lado-suporte">
            <div className="painel__topo">
              <h2 className="painel__titulo" id="lado-suporte">Suporte</h2>
              <a className="tabela__link" {...ir('/portal/suporte')}>Ver os tickets</a>
            </div>
            <div className="painel__corpo">
              <p className="gaveta__nota">
                {emAberto.length ? `${emAberto.length} ${emAberto.length === 1 ? 'ticket em aberto' : 'tickets em aberto'} com a equipe.` : 'Nenhum ticket em aberto.'} Precisa de um ajuste ou achou um erro? Abra um ticket.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
