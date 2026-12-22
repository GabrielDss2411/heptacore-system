import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { Botao, Selo } from '@heptacore/componentes';
import { Abas } from '../../casca/Abas';
import { useAvisar } from '../../casca/AvisoFlutuante';
import { usePortal } from '../../casca/Portal';
import { useCarteira } from '../../carteira/ProvedorDaCarteira';
import { Numeros } from '../../carteira/partes';
import { situacaoDoContrato } from '../../carteira/regras';
import { SITUACOES_DO_BOLETO, boletosDe } from '../../carteira/boletos';
import { dataCurta, dataDe, reais } from '../../leads/regras';

// Fluxo 14 · O portal do cliente, 14.2 (RN-14.05 a RN-14.07): os boletos (as parcelas dos contratos), com a situação e o
// que fazer com cada um, e os contratos numa aba ao lado. Os estados pelo endereço: ?aba=contratos e ?cliente=.

export function PortalFinanceiro() {
  const [busca, setBusca] = useSearchParams();
  const avisar = useAvisar();
  const { cliente: c } = usePortal();
  const { contratos: todos } = useCarteira();
  const contratos = todos.filter((k) => k.cliente === c.id);
  const boletos = boletosDe(contratos);
  const aba = busca.get('aba') === 'contratos' ? 'contratos' : 'boletos';
  useEffect(() => { document.title = `Financeiro · ${c.empresa} · HeptaCore`; }, [c.empresa]);
  const soma = (f: (s: string) => boolean) => boletos.filter((b) => f(b.situacao)).reduce((t, b) => t + b.valor, 0);
  const escolher = (v: string) => { const n = new URLSearchParams(busca); if (v === 'boletos') n.delete('aba'); else n.set('aba', v); setBusca(n, { replace: true }); };

  const copiar = async (linha: string) => {
    try {
      await navigator.clipboard.writeText(linha.replace(/\D/g, ''));
    } catch {
      /* sem a área de transferência, o aviso continua */
    }
    avisar('Código copiado. Cole no app do seu banco para pagar.');
  };

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Financeiro</h1>
          <p className="pagina__texto">Os boletos e os contratos da {c.empresa} com a HeptaCore.</p>
        </div>
      </div>
      {/* 14.2.1 · os números */}
      <Numeros titulo="Os números do financeiro" itens={[
        { rotulo: 'Em aberto', valor: reais(soma((s) => s === 'aberto')), detalhe: 'Boletos emitidos, dentro do prazo' },
        { rotulo: 'Vencido', valor: reais(soma((s) => s === 'vencido')), detalhe: soma((s) => s === 'vencido') ? 'Pague o quanto antes para o projeto seguir' : 'Nada vencido' },
        { rotulo: 'Pago', valor: reais(soma((s) => s === 'pago')), detalhe: 'Desde a assinatura' },
      ]} />
      <section className="painel" aria-labelledby="titulo-financeiro">
        <div className="painel__topo">
          <h2 className="visualmente-escondido" id="titulo-financeiro">Os boletos e os contratos</h2>
          <Abas rotulo="O financeiro" escolhida={aba} aoEscolher={escolher}
            abas={[{ valor: 'boletos', texto: 'Boletos', quantidade: boletos.length, id: 'aba-boletos', controla: 'painel-financeiro' }, { valor: 'contratos', texto: 'Contratos', quantidade: contratos.length, id: 'aba-contratos', controla: 'painel-financeiro' }]} />
        </div>
        <div role="tabpanel" id="painel-financeiro" aria-labelledby={'aba-' + aba}>
          {aba === 'boletos' ? (
            boletos.length === 0 ? (
              <div className="tabela__vazio"><strong>Nenhum boleto ainda</strong><p>Os boletos aparecem aqui quando o contrato for assinado.</p></div>
            ) : (
              <div className="tabela">
                <table>
                  <thead>
                    <tr><th scope="col">Parcela</th><th scope="col">Vencimento</th><th scope="col" className="tabela__numero">Valor</th><th scope="col">Situação</th><th scope="col"><span className="visualmente-escondido">Ações</span></th></tr>
                  </thead>
                  <tbody>
                    {boletos.map((b) => {
                      const s = SITUACOES_DO_BOLETO[b.situacao];
                      return (
                        <tr key={b.id}>
                          <td><span className="tabela__principal"><strong>{b.parcela}</strong><span>Contrato {b.contrato} · {b.projeto}</span></span></td>
                          <td>{b.vence ? dataCurta(dataDe(b.vence)) : b.quando}</td>
                          <td className="tabela__numero">{reais(b.valor)}</td>
                          <td><Selo tom={s.tom}>{s.nome(b)}</Selo></td>
                          <td>
                            {/* RN-14.06 · o boleto emitido e não pago: copiar o código e baixar o PDF */}
                            {(b.situacao === 'aberto' || b.situacao === 'vencido') && (
                              <span className="portal__acoes">
                                <Botao tamanho="p" icone="copiar" onClick={() => copiar(b.linha)} aria-label={`Copiar o código do boleto: ${b.parcela}`}>Copiar o código</Botao>
                                <Botao tamanho="p" icone="baixar" onClick={() => avisar('No protótipo, o PDF ainda não existe: ele vem do serviço de cobrança.')} aria-label={`Baixar o boleto: ${b.parcela}`}>Baixar o boleto</Botao>
                              </span>
                            )}
                            {b.situacao === 'pago' && <Botao tamanho="p" onClick={() => avisar('No protótipo, o comprovante ainda não existe: ele vem do serviço de cobrança.')} aria-label={`Ver o comprovante: ${b.parcela}`}>Ver o comprovante</Botao>}
                            {b.situacao === 'emitir' && <span className="portal__nota">Emitido {b.quando.charAt(0).toLowerCase() + b.quando.slice(1)}</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : contratos.length === 0 ? (
            <div className="tabela__vazio"><strong>Nenhum contrato ainda</strong><p>O contrato aparece aqui quando a proposta for aceita.</p></div>
          ) : (
            <div className="tabela">
              <table>
                <thead>
                  <tr><th scope="col">Contrato</th><th scope="col" className="tabela__numero">Valor</th><th scope="col">Situação</th><th scope="col"><span className="visualmente-escondido">Ações</span></th></tr>
                </thead>
                <tbody>
                  {contratos.map((k) => {
                    const s = situacaoDoContrato(k);
                    return (
                      <tr key={k.id}>
                        <td><span className="tabela__principal"><strong>Contrato {k.numero}</strong><span>{k.projeto} · {k.opcao}</span></span></td>
                        <td className="tabela__numero">{reais(k.valor)}</td>
                        <td><Selo tom={s.tom}>{s.nome}</Selo></td>
                        <td><Botao tamanho="p" onClick={() => avisar('No protótipo, o contrato assinado ainda não está guardado: ele vem da assinatura eletrônica.')} aria-label={`Abrir o contrato ${k.numero}`}>Abrir o contrato</Botao></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
