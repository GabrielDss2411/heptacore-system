import { Fragment } from 'react';
import { Botao, BotaoIcone, BotaoTexto, Selecao, Selo } from '@heptacore/componentes';
import { Dialogo } from '../casca/Dialogo';
import type { Etapa } from '../dados/tipos';
import { ETAPAS, NOMES, NOTA, equipeParaLer, maiuscula, quando, reais, seloDoLead, type LeadVivo } from './regras';
import { DECISORES, DORES, INVESTIMENTOS, MOMENTOS, PORTAS, RESULTADOS, temTriagem, textoDe, type Resultado } from './triagem';

// A gaveta do lead (fluxos 3.3 e 4.3): abre por cima da tela, à direita, sem sair do funil ou da lista. Mostra a etapa,
// as ações (avançar, mudar a etapa, marcar como perdido ou voltar para o funil), os dados, a nota de passagem e o histórico.

type GavetaProps = {
  lead?: LeadVivo;
  aoFechar: () => void;
  aoAvancar: (l: LeadVivo) => void;
  aoMover: (l: LeadVivo, etapa: Etapa) => void;
  aoPerder: (l: LeadVivo) => void;
  aoReabrir: (l: LeadVivo) => void;
};

function Dados({ pares, empilhados }: { pares: [string, string | undefined][]; empilhados?: boolean }) {
  return (
    <dl className={'dados' + (empilhados ? ' dados--empilhados' : '')}>
      {pares
        .filter(([, v]) => v)
        .map(([k, v]) => (
          <Fragment key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </Fragment>
        ))}
    </dl>
  );
}

export function GavetaDoLead({ lead: l, aoFechar, aoAvancar, aoMover, aoPerder, aoReabrir }: GavetaProps) {
  return (
    <Dialogo aberto={!!l} aoFechar={aoFechar} className="gaveta" rotuloId="gaveta-titulo">
      {l && <Miolo l={l} aoFechar={aoFechar} aoAvancar={aoAvancar} aoMover={aoMover} aoPerder={aoPerder} aoReabrir={aoReabrir} />}
    </Dialogo>
  );
}

function Miolo({ l, aoFechar, aoAvancar, aoMover, aoPerder, aoReabrir }: Omit<GavetaProps, 'lead'> & { l: LeadVivo }) {
  const selo = seloDoLead(l);
  const i = ETAPAS.indexOf(l.etapa);
  const proxima = !l.perdido && i < ETAPAS.length - 1 ? ETAPAS[i + 1] : null;
  const nota = l.nota;
  return (
    <>
      <div className="gaveta__topo">
        <div>
          <Selo tom={selo.tom}>{selo.texto}</Selo>
          <h2 className="gaveta__titulo" id="gaveta-titulo" tabIndex={-1} data-foco-inicial="">
            {l.empresa}
          </h2>
          <p className="gaveta__subtitulo">
            {[[l.contato, l.cargo].filter(Boolean).join(', '), l.cidade].filter(Boolean).join(' · ')}
          </p>
        </div>
        <BotaoIcone icone="fechar" rotulo="Fechar o lead" onClick={aoFechar} />
      </div>
      <div className="gaveta__acoes">
        {proxima && (
          <Botao variante="principal" tamanho="p" iconeDepois="seta" onClick={() => aoAvancar(l)}>
            Avançar para {NOMES[proxima]}
          </Botao>
        )}
        {!l.perdido && (
          <div className="gaveta__etapa">
            <span aria-hidden="true">Etapa</span>
            <Selecao aria-label="Etapa" tamanho="p" valor={l.etapa} aoMudar={(v) => aoMover(l, v as Etapa)}
              opcoes={ETAPAS.map((e) => ({ valor: e, texto: NOMES[e] }))} />
          </div>
        )}
        {l.perdido ? (
          <Botao tamanho="p" onClick={() => aoReabrir(l)}>
            Voltar para {NOMES[l.perdido.etapa as Etapa]}
          </Botao>
        ) : (
          <BotaoTexto className="gaveta__perder" onClick={() => aoPerder(l)}>Marcar como perdido</BotaoTexto>
        )}
      </div>
      <div className="gaveta__corpo">
        {l.perdido && (
          <p className="aviso gaveta__aviso">
            Perdido em {l.perdido.data}, em {NOMES[l.perdido.etapa as Etapa]}. Volta para a retomada em {l.perdido.volta}.
            {l.perdido.obs ? ' ' + l.perdido.obs : ''}
          </p>
        )}
        <section className="gaveta__bloco" aria-labelledby="gaveta-dados">
          <h3 className="gaveta__rotulo" id="gaveta-dados">Dados</h3>
          <Dados
            pares={[
              ['Setor', l.setor],
              ['Equipe', equipeParaLer(l.equipe)],
              ['WhatsApp', l.whatsapp],
              ['E-mail', l.email],
              ['Cidade', l.cidade],
              ['Origem', l.origem],
              ['Dono', l.dono.nome],
              ['Entrou', l.entrou],
              ['Diagnóstico', l.diagnostico ? maiuscula(quando(l.diagnostico)) + ', com o ' + l.diagnostico.closer : ''],
              ['Proposta', l.valor ? reais(l.valor) : ''],
            ]}
          />
        </section>
        {/* as respostas do quiz de triagem: do site, ou do cadastro à mão (fluxo 10, RN-10.11) */}
        <section className="gaveta__bloco" aria-labelledby="gaveta-triagem">
          <h3 className="gaveta__rotulo" id="gaveta-triagem">Triagem</h3>
          {temTriagem(l.triagem) ? (
            <div className="gaveta__triagem">
              {l.triagem!.resultado && RESULTADOS[l.triagem!.resultado as Resultado] && (
                <p className="novo-lead__resultado">
                  <Selo tom={RESULTADOS[l.triagem!.resultado as Resultado].tom}>{RESULTADOS[l.triagem!.resultado as Resultado].texto}</Selo>
                  <span>{RESULTADOS[l.triagem!.resultado as Resultado].explica}</span>
                </p>
              )}
              <Dados
                pares={[
                  ['Começou por', textoDe(PORTAS, l.triagem!.entrada)],
                  ['A maior dor', textoDe(DORES, l.triagem!.dor)],
                  ['Quem decide', textoDe(DECISORES, l.triagem!.decisor)],
                  ['Quando', textoDe(MOMENTOS, l.triagem!.momento)],
                  ['Investimento', textoDe(INVESTIMENTOS, l.triagem!.investimento)],
                ]}
              />
              {l.triagem!.conte && (
                <div>
                  <h4>Como a dor aparece, com as palavras do lead</h4>
                  <blockquote>{l.triagem!.conte}</blockquote>
                </div>
              )}
              {l.triagem!.tentou && (
                <div>
                  <h4>O que já tentou</h4>
                  <blockquote>{l.triagem!.tentou}</blockquote>
                </div>
              )}
            </div>
          ) : (
            <p className="gaveta__nota">O lead ainda não respondeu à triagem. As respostas do quiz do site entram aqui, e no cadastro à mão dá para preencher.</p>
          )}
        </section>
        <section className="gaveta__bloco" aria-labelledby="gaveta-nota">
          <h3 className="gaveta__rotulo" id="gaveta-nota">Nota de passagem</h3>
          {nota && !nota.texto && <Dados empilhados pares={Object.entries(NOTA).map(([k, rotulo]) => [rotulo, nota[k as keyof typeof NOTA]])} />}
          {nota?.texto && <p className="gaveta__nota">{nota.texto}</p>}
          {!nota && <p className="gaveta__nota">A nota é escrita quando o diagnóstico é marcado, para o closer ler antes da conversa.</p>}
        </section>
        <section className="gaveta__bloco" aria-labelledby="gaveta-historico">
          <h3 className="gaveta__rotulo" id="gaveta-historico">Histórico</h3>
          <ol className="historico">
            {l.historico.map((h, k) => (
              <li key={k}>
                <span>{h.texto}</span>
                <time>{h.quando}</time>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
