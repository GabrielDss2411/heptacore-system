import { useEffect, useState, type FormEvent } from 'react';
import { Botao, BotaoIcone, BotaoTexto, CampoRotulado, EnvioDeFotos, type Foto } from '@heptacore/componentes';
import { Dialogo } from '../casca/Dialogo';
import type { Projeto } from '../dados/tipos';
import { AREA_NOVA, MOTIVOS, ORDEM_DOS_CAMPOS, URGENCIAS, conferirPedido, type ErrosDoPedido, type PedidoDeTicket } from './regras';

// 15.1 · Abrir um ticket (2-especificacao/flows/15-suporte.md): a gaveta do pedido, no portal do cliente. O projeto (já
// escolhido quando há um só), a urgência e o motivo lado a lado, a área do sistema (ou uma área que ainda não existe), a
// descrição e as fotos. O que foi preenchido fica guardado ao fechar (15.1.7), até enviar ou descartar.

type Props = {
  aberta: boolean;
  projetos: Projeto[];
  areas: (projeto: string) => string[];
  pedido: PedidoDeTicket;
  mudar: (p: PedidoDeTicket) => void;
  fotos: Foto[];
  mudarFotos: (f: Foto[]) => void;
  /** ?verificar=1: abre com a conferência já feita, para ver os erros pelo endereço. */
  verificar?: boolean;
  aoFechar: () => void;
  aoEnviar: () => void;
  aoDescartar: () => void;
};

export function GavetaNovoTicket({ aberta, projetos, areas, pedido: p, mudar, fotos, mudarFotos, verificar, aoFechar, aoEnviar, aoDescartar }: Props) {
  const [erros, setErros] = useState<ErrosDoPedido>({});
  useEffect(() => {
    if (aberta) setErros(verificar ? conferirPedido(p) : {});
  }, [aberta]);
  const campo = <K extends keyof PedidoDeTicket>(chave: K, valor: PedidoDeTicket[K]) => {
    const novo = { ...p, [chave]: valor };
    // trocar de projeto troca as áreas: a área escolhida antes pode não existir no outro
    if (chave === 'projeto') { novo.area = ''; novo.areaNova = ''; }
    mudar(novo);
    if (erros[chave as keyof ErrosDoPedido]) setErros((x) => ({ ...x, [chave]: undefined }));
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const achados = conferirPedido(p);
    setErros(achados);
    const primeiro = ORDEM_DOS_CAMPOS.find((k) => achados[k]);
    if (primeiro) {
      setTimeout(() => document.getElementById('ticket-' + primeiro)?.focus());
      return;
    }
    aoEnviar();
  };
  const dasAreas = p.projeto ? areas(p.projeto) : [];

  return (
    <Dialogo aberto={aberta} aoFechar={aoFechar} className="gaveta" rotuloId="novo-ticket-titulo">
      <form className="gaveta__form" noValidate onSubmit={enviar}>
        <div className="gaveta__topo">
          <div>
            <h2 className="gaveta__titulo gaveta__titulo--sem-selo" id="novo-ticket-titulo">Abrir um ticket</h2>
            <p className="gaveta__subtitulo">Conte o que você precisa. A equipe da HeptaCore recebe na hora e você acompanha por aqui.</p>
          </div>
          <BotaoIcone icone="fechar" rotulo="Fechar o pedido" onClick={aoFechar} />
        </div>
        <div className="gaveta__corpo">
          <section className="gaveta__bloco" aria-labelledby="ticket-o-que">
            <h3 className="gaveta__rotulo" id="ticket-o-que">O pedido</h3>
            <div className="novo-lead__campos">
              {/* RN-15.02 · com um projeto só, ele já vem escolhido */}
              <CampoRotulado tipo="selecao" rotulo="Projeto" id="ticket-projeto" name="projeto" valor={p.projeto} erro={erros.projeto}
                aoMudar={(v) => campo('projeto', v)} opcoes={projetos.map((x) => ({ valor: x.id, texto: x.nome }))} />
              <div className="janela__dupla">
                <CampoRotulado tipo="selecao" rotulo="Urgência" id="ticket-urgencia" name="urgencia" valor={p.urgencia} erro={erros.urgencia}
                  aoMudar={(v) => campo('urgencia', v as PedidoDeTicket['urgencia'])}
                  opcoes={Object.entries(URGENCIAS).map(([v, u]) => ({ valor: v, texto: u.nome, detalhe: u.detalhe }))} />
                <CampoRotulado tipo="selecao" rotulo="Motivo" id="ticket-motivo" name="motivo" valor={p.motivo} erro={erros.motivo}
                  aoMudar={(v) => campo('motivo', v as PedidoDeTicket['motivo'])}
                  opcoes={Object.entries(MOTIVOS).map(([v, m]) => ({ valor: v, texto: m.nome, detalhe: m.detalhe }))} />
              </div>
              {/* RN-15.04 · a área do sistema, ou uma área que ainda não existe */}
              <CampoRotulado tipo="selecao" rotulo="Área do sistema" id="ticket-area" name="area" valor={p.area} erro={erros.area}
                ajuda={p.projeto ? 'Onde no sistema isso acontece, ou onde a novidade entraria.' : 'Escolha o projeto primeiro.'}
                aoMudar={(v) => campo('area', v)}
                opcoes={[...dasAreas.map((a) => ({ valor: a, texto: a })), { valor: AREA_NOVA, texto: 'Uma área que ainda não existe', detalhe: 'Para pedir uma parte nova do sistema' }]} />
              {p.area === AREA_NOVA && (
                <CampoRotulado rotulo="Como você chamaria essa área?" id="ticket-areaNova" name="areaNova" placeholder="Medições da obra" value={p.areaNova} erro={erros.areaNova}
                  onChange={(e) => campo('areaNova', e.target.value)} />
              )}
              <CampoRotulado tipo="longo" rotulo="O que você precisa" id="ticket-descricao" name="descricao" rows={6} value={p.descricao} erro={erros.descricao}
                ajuda="O que acontece, onde e o que você esperava. Quanto mais detalhe, mais rápido a equipe resolve."
                onChange={(e) => campo('descricao', e.target.value)} />
            </div>
          </section>
          <section className="gaveta__bloco" aria-label="As fotos do pedido">
            <EnvioDeFotos rotulo="Fotos (opcional)" fotos={fotos} aoMudar={mudarFotos} />
          </section>
        </div>
        <div className="gaveta__rodape">
          <BotaoTexto className="gaveta__descartar" onClick={aoDescartar}>Descartar</BotaoTexto>
          <Botao variante="principal" tamanho="p" type="submit">Enviar o ticket</Botao>
        </div>
      </form>
    </Dialogo>
  );
}
