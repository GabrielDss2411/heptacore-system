import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Botao, BotaoIcone, CampoRotulado, Icone } from '@heptacore/componentes';
import { Dialogo } from '../casca/Dialogo';
import type { Lead } from '../dados/tipos';
import { HOJE, MOTIVOS, dataLonga, somarDias, type LeadVivo } from './regras';

// As janelas que pedem um dado antes de mover o lead, as mesmas do protótipo: o dia e a nota do diagnóstico (3.2.2, a
// passagem para o closer, RN-3.03) e o motivo da perda (3.4, RN-3.04). ?verificar=1 abre a janela já conferida.

type Base = { lead?: LeadVivo; verificar?: boolean; aoFechar: () => void };

/** A moldura de toda janela: o título, o texto, o botão de cancelar e os botões do rodapé. */
export function Janela({ id, aberta, aoFechar, titulo, texto, acao, aoEnviar, children }: {
  id: string;
  aberta: boolean;
  aoFechar: () => void;
  titulo: string;
  texto: ReactNode;
  acao: string;
  aoEnviar: (e: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
}) {
  return (
    <Dialogo aberto={aberta} aoFechar={aoFechar} className="janela" rotuloId={id}>
      <form className="janela__form" noValidate onSubmit={aoEnviar}>
        <div className="janela__topo">
          <div>
            <h2 className="janela__titulo" id={id}>{titulo}</h2>
            <p className="janela__texto">{texto}</p>
          </div>
          <BotaoIcone icone="fechar" rotulo="Cancelar" onClick={aoFechar} />
        </div>
        <div className="janela__corpo">{children}</div>
        <div className="janela__rodape">
          <Botao tamanho="p" onClick={aoFechar}>Cancelar</Botao>
          <Botao variante="principal" tamanho="p" type="submit">{acao}</Botao>
        </div>
      </form>
    </Dialogo>
  );
}

/** Leva o foco para o primeiro campo com erro. */
const focarPrimeiro = (ids: string[]) => setTimeout(() => ids.length && document.getElementById(ids[0])?.focus());

export function JanelaMarcado({ lead, verificar, aoFechar, aoMarcar }: Base & { aoMarcar: (l: LeadVivo, diagnostico: NonNullable<Lead['diagnostico']>, nota: string) => void }) {
  const [dia, setDia] = useState('');
  const [hora, setHora] = useState('');
  const [closer, setCloser] = useState('Gabriel');
  const [nota, setNota] = useState('');
  const [erros, setErros] = useState({ dia: '', hora: '', nota: '' });

  const conferir = (v = { dia, hora, nota }) => {
    const e = {
      dia: v.dia ? '' : 'Escolha o dia do diagnóstico.',
      hora: v.hora ? '' : 'Escolha o horário.',
      nota: v.nota.trim() ? '' : 'Escreva a nota: o closer lê antes do diagnóstico.',
    };
    setErros(e);
    focarPrimeiro((['dia', 'hora', 'nota'] as const).filter((k) => e[k]).map((k) => 'diagnostico-' + k));
    return !e.dia && !e.hora && !e.nota;
  };
  // ao abrir: os campos vazios e, com ?verificar=1, já conferidos
  useEffect(() => {
    if (!lead) return;
    setDia(''); setHora(''); setCloser('Gabriel'); setNota(''); setErros({ dia: '', hora: '', nota: '' });
    if (verificar) conferir({ dia: '', hora: '', nota: '' });
  }, [lead?.id]);

  return (
    <Janela
      id="janela-marcado-titulo"
      aberta={!!lead}
      aoFechar={aoFechar}
      titulo="Marcar o diagnóstico"
      texto={<><strong>{lead?.empresa}</strong> passa para o closer, que lê a nota antes da conversa.</>}
      acao="Marcar o diagnóstico"
      aoEnviar={(e) => {
        e.preventDefault();
        if (lead && conferir()) aoMarcar(lead, { data: dia, hora, closer }, nota.trim());
      }}
    >
      <div className="janela__dupla">
        <CampoRotulado rotulo="Dia" id="diagnostico-dia" name="dia" type="date" data-foco-inicial="" min="2026-12-05" value={dia} erro={erros.dia}
          onChange={(e) => { setDia(e.target.value); setErros((x) => ({ ...x, dia: '' })); }} />
        <CampoRotulado rotulo="Horário" id="diagnostico-hora" name="hora" type="time" step={900} value={hora} erro={erros.hora}
          onChange={(e) => { setHora(e.target.value); setErros((x) => ({ ...x, hora: '' })); }} />
      </div>
      <CampoRotulado tipo="selecao" rotulo="Closer" id="diagnostico-closer" name="closer" valor={closer} aoMudar={setCloser}
        opcoes={[{ valor: 'Gabriel', texto: 'Gabriel' }, { valor: 'Victor', texto: 'Victor' }]} />
      <CampoRotulado tipo="longo" rotulo="Nota de passagem" id="diagnostico-nota" name="nota" rows={5} value={nota} erro={erros.nota}
        ajuda="O que o closer precisa saber para não perguntar de novo."
        placeholder="Quem vem na conversa, o problema nas palavras do lead, o que já usa hoje, o momento e o que ele perguntou."
        onChange={(e) => { setNota(e.target.value); setErros((x) => ({ ...x, nota: '' })); }} />
    </Janela>
  );
}

export function JanelaPerdido({ lead, verificar, aoFechar, aoPerder }: Base & { aoPerder: (l: LeadVivo, motivo: string, obs: string) => void }) {
  const [motivo, setMotivo] = useState('');
  const [obs, setObs] = useState('');
  const [erro, setErro] = useState('');
  const ERRO = 'Escolha o motivo: ele mostra onde o funil perde gente.';

  useEffect(() => {
    if (!lead) return;
    setMotivo(''); setObs(''); setErro(verificar ? ERRO : '');
  }, [lead?.id]);

  return (
    <Janela
      id="janela-perdido-titulo"
      aberta={!!lead}
      aoFechar={aoFechar}
      titulo="Por que perdemos este lead?"
      texto={<><strong>{lead?.empresa}</strong> sai do funil e volta para a retomada em 90 dias, em {dataLonga(somarDias(HOJE, 90))}.</>}
      acao="Marcar como perdido"
      aoEnviar={(e) => {
        e.preventDefault();
        if (!lead) return;
        if (!motivo) {
          setErro(ERRO);
          focarPrimeiro(['motivo-0']);
          return;
        }
        aoPerder(lead, motivo, obs.trim());
      }}
    >
      <fieldset className={'campo-rotulado opcoes' + (erro ? ' campo-rotulado--erro' : '')} aria-describedby="motivo-ajuda">
        <legend className="campo-rotulado__rotulo">Motivo</legend>
        {MOTIVOS.map((m, i) => (
          <label className="opcao" key={m.valor}>
            <input type="radio" id={'motivo-' + i} name="motivo" value={m.valor} data-foco-inicial={i === 0 ? '' : undefined} checked={motivo === m.valor}
              aria-invalid={erro && i === 0 ? true : undefined}
              onChange={() => { setMotivo(m.valor); setErro(''); }} />
            <span>{m.valor}</span>
            <span className="opcao__detalhe">{m.detalhe}</span>
          </label>
        ))}
        <span className="campo-rotulado__ajuda" id="motivo-ajuda" role={erro ? 'alert' : undefined}>
          {erro && (<><Icone nome="alerta" /><span>{erro}</span></>)}
        </span>
      </fieldset>
      <CampoRotulado tipo="longo" rotulo="O que aconteceu (opcional)" id="perdido-obs" name="obs" rows={3} value={obs}
        ajuda="Ajuda quem retomar a conversa daqui a 90 dias." onChange={(e) => setObs(e.target.value)} />
    </Janela>
  );
}

export function JanelaRemarcar({ lead, verificar, aoFechar, aoRemarcar }: Base & { aoRemarcar: (l: LeadVivo, diagnostico: NonNullable<Lead['diagnostico']>) => void }) {
  const [dia, setDia] = useState('');
  const [hora, setHora] = useState('');
  const [closer, setCloser] = useState('Gabriel');
  const [erros, setErros] = useState({ dia: '', hora: '' });

  const conferir = (v = { dia, hora }) => {
    const e = { dia: v.dia ? '' : 'Escolha o dia novo.', hora: v.hora ? '' : 'Escolha o horário.' };
    setErros(e);
    focarPrimeiro((['dia', 'hora'] as const).filter((k) => e[k]).map((k) => 'remarcar-' + k));
    return !e.dia && !e.hora;
  };
  useEffect(() => {
    if (!lead) return;
    setDia(''); setHora(''); setCloser(lead.diagnostico?.closer ?? 'Gabriel'); setErros({ dia: '', hora: '' });
    if (verificar) conferir({ dia: '', hora: '' });
  }, [lead?.id]);

  return (
    <Janela
      id="janela-remarcar-titulo"
      aberta={!!lead}
      aoFechar={aoFechar}
      titulo="Remarcar o diagnóstico"
      texto={<><strong>{lead?.empresa}</strong> volta para os próximos diagnósticos, com a mesma nota de passagem. Se faltar de novo, vai para a nutrição.</>}
      acao="Remarcar"
      aoEnviar={(e) => {
        e.preventDefault();
        if (lead && conferir()) aoRemarcar(lead, { data: dia, hora, closer });
      }}
    >
      <div className="janela__dupla">
        <CampoRotulado rotulo="Dia" id="remarcar-dia" name="dia" type="date" data-foco-inicial="" min="2026-12-05" value={dia} erro={erros.dia}
          ajuda="Nos próximos 2 dias úteis, no máximo 5."
          onChange={(e) => { setDia(e.target.value); setErros((x) => ({ ...x, dia: '' })); }} />
        <CampoRotulado rotulo="Horário" id="remarcar-hora" name="hora" type="time" step={900} value={hora} erro={erros.hora}
          onChange={(e) => { setHora(e.target.value); setErros((x) => ({ ...x, hora: '' })); }} />
      </div>
      <CampoRotulado tipo="selecao" rotulo="Closer" id="remarcar-closer" name="closer" valor={closer} aoMudar={setCloser}
        opcoes={[{ valor: 'Gabriel', texto: 'Gabriel' }, { valor: 'Victor', texto: 'Victor' }]} />
    </Janela>
  );
}

const OPCOES = [
  { valor: 'Essencial', detalhe: 'O primeiro ganho, com o escopo menor' },
  { valor: 'Completo', detalhe: 'O plano inteiro do diagnóstico' },
];

export function JanelaProposta({ lead, verificar, aoFechar, aoRegistrar }: Base & { aoRegistrar: (l: LeadVivo, valor: number, dia: string, opcao: string) => void }) {
  const [valor, setValor] = useState('');
  const [dia, setDia] = useState('2026-12-05');
  const [opcao, setOpcao] = useState('Essencial');
  const [erros, setErros] = useState({ valor: '', dia: '' });

  const conferir = (v = { valor, dia }) => {
    const numero = Number(v.valor.replace(/\D/g, ''));
    const e = {
      valor: !v.valor.trim() ? 'Escreva o valor da opção escolhida.' : !numero ? 'Escreva só o número, como 12.400.' : '',
      dia: v.dia ? '' : 'Escolha o dia da apresentação.',
    };
    setErros(e);
    focarPrimeiro((['valor', 'dia'] as const).filter((k) => e[k]).map((k) => 'proposta-' + k));
    return e.valor || e.dia ? 0 : numero;
  };
  useEffect(() => {
    if (!lead) return;
    setValor(''); setDia('2026-12-05'); setOpcao('Essencial'); setErros({ valor: '', dia: '' });
    if (verificar) conferir({ valor: '', dia: '2026-12-05' });
  }, [lead?.id]);

  return (
    <Janela
      id="janela-proposta-titulo"
      aberta={!!lead}
      aoFechar={aoFechar}
      titulo="Registrar a proposta"
      texto={<><strong>{lead?.empresa}</strong> vai para Proposta, e o follow-up começa a contar do dia da apresentação.</>}
      acao="Registrar a proposta"
      aoEnviar={(e) => {
        e.preventDefault();
        const numero = lead && conferir();
        if (lead && numero) aoRegistrar(lead, numero, dia, opcao);
      }}
    >
      <div className="janela__dupla">
        <CampoRotulado rotulo="Valor (R$)" id="proposta-valor" name="valor" type="text" inputMode="numeric" autoComplete="off" data-foco-inicial="" placeholder="12.400"
          value={valor} erro={erros.valor} onChange={(e) => { setValor(e.target.value); setErros((x) => ({ ...x, valor: '' })); }} />
        <CampoRotulado rotulo="Apresentada em" id="proposta-dia" name="dia" type="date" max="2026-12-05" value={dia} erro={erros.dia}
          ajuda="A proposta é sempre apresentada ao vivo."
          onChange={(e) => { setDia(e.target.value); setErros((x) => ({ ...x, dia: '' })); }} />
      </div>
      <fieldset className="campo-rotulado opcoes">
        <legend className="campo-rotulado__rotulo">Opção</legend>
        {OPCOES.map((o) => (
          <label className="opcao" key={o.valor}>
            <input type="radio" name="opcao" value={o.valor} checked={opcao === o.valor} onChange={() => setOpcao(o.valor)} />
            <span>{o.valor}</span>
            <span className="opcao__detalhe">{o.detalhe}</span>
          </label>
        ))}
      </fieldset>
    </Janela>
  );
}
