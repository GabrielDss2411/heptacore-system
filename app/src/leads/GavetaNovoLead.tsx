import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Aviso, Botao, BotaoIcone, BotaoTexto, CampoRotulado, Selo } from '@heptacore/componentes';
import { Dialogo } from '../casca/Dialogo';
import { conferirEmail, digitosDoTelefone, erroDoTelefone, formatarTelefone, procurarRepetido } from './contato';
import type { Triagem } from '../dados/tipos';
import { EQUIPES, NOMES, ORIGENS, SEGMENTOS, type LeadVivo } from './regras';
import { DECISORES, DORES, INVESTIMENTOS, MOMENTOS, PORTAS, RESULTADOS, classificar } from './triagem';

// Fluxo 10 · Novo lead (2-especificacao/flows/10-novo-lead.md): a gaveta do cadastro à mão, para o lead que chega fora do
// site (a prospecção do BDR, a indicação, a rede de contatos). Abre do Funil e da Lista, por cima da tela, à direita, como
// a gaveta do lead. O que foi digitado fica guardado ao fechar (RN-10.07), até cadastrar ou descartar.

/** O que a pessoa preenche no cadastro. */
export type Rascunho = {
  empresa: string;
  contato: string;
  cargo: string;
  whatsapp: string;
  email: string;
  setor: string;
  equipe: string;
  cidade: string;
  origem: string;
  dono: string;
  etapa: 'frio' | 'conversa' | 'qualificado';
  nota: string;
  /** As respostas do quiz de triagem do site, todas opcionais no cadastro à mão (RN-10.09). */
  triagem: Triagem;
};

export const RASCUNHO_VAZIO: Rascunho = {
  empresa: '', contato: '', cargo: '', whatsapp: '', email: '', setor: '', equipe: '', cidade: '', origem: '', dono: 'Victor', etapa: 'frio', nota: '',
  triagem: { entrada: '', dor: '', conte: '', decisor: '', momento: '', tentou: '', investimento: '' },
};

type Erros = Partial<Record<'empresa' | 'contato' | 'whatsapp' | 'email' | 'origem', string>>;

/** A conferência do cadastro inteiro (RN-10.02 e RN-10.03). */
export function conferirRascunho(r: Rascunho): Erros {
  const e: Erros = {};
  if (r.empresa.trim().length < 2) e.empresa = 'Escreva o nome da empresa.';
  if (r.contato.trim().length < 2) e.contato = 'Escreva o nome de quem fala pela empresa.';
  if (!digitosDoTelefone(r.whatsapp) && !r.email.trim()) e.whatsapp = 'Escreva o WhatsApp ou o e-mail: sem um contato, ninguém fala com o lead.';
  else {
    const fone = erroDoTelefone(r.whatsapp);
    if (fone) e.whatsapp = fone;
    const email = conferirEmail(r.email).erro;
    if (email) e.email = email;
  }
  if (!r.origem) e.origem = 'Escolha de onde o lead veio: a origem mostra o que traz cliente.';
  return e;
}

const ORDEM: (keyof Erros)[] = ['empresa', 'contato', 'whatsapp', 'email', 'origem'];

type Props = {
  aberta: boolean;
  rascunho: Rascunho;
  mudar: (r: Rascunho) => void;
  leads: LeadVivo[];
  /** ?verificar=1: abre com a conferência já feita, para o quadro dos fluxos. */
  verificar?: boolean;
  aoFechar: () => void;
  aoCadastrar: (r: Rascunho, outro: boolean) => void;
  aoAbrirLead: (id: string) => void;
  aoDescartar: () => void;
};

export function GavetaNovoLead({ aberta, rascunho: r, mudar, leads, verificar, aoFechar, aoCadastrar, aoAbrirLead, aoDescartar }: Props) {
  const [erros, setErros] = useState<Erros>({});
  // o e-mail com a sugestão aparece depois que a pessoa sai do campo, para não interromper a digitação
  const [emailVisto, setEmailVisto] = useState(false);
  const outro = useRef(false);

  useEffect(() => {
    if (!aberta) return;
    setEmailVisto(!!r.email);
    setErros(verificar ? conferirRascunho(r) : {});
  }, [aberta]);

  const resultado = classificar(r.equipe, r.triagem);
  const resposta = (chave: keyof Triagem, valor: string) => mudar({ ...r, triagem: { ...r.triagem, [chave]: valor } });
  const escolhas = (lista: { valor: string; texto: string }[]) => lista;

  const repetido = useMemo(() => procurarRepetido(leads, r.empresa, r.whatsapp), [leads, r.empresa, r.whatsapp]);
  const sugestao = emailVisto ? conferirEmail(r.email).sugestao : undefined;

  const campo = <K extends keyof Rascunho>(chave: K, valor: Rascunho[K]) => {
    mudar({ ...r, [chave]: valor });
    if (chave in erros) setErros((x) => ({ ...x, [chave]: undefined, ...(chave === 'email' || chave === 'whatsapp' ? { whatsapp: undefined, email: undefined } : {}) }));
  };

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const achados = conferirRascunho(r);
    setErros(achados);
    const primeiro = ORDEM.find((k) => achados[k]);
    if (primeiro) {
      setTimeout(() => document.getElementById('novo-' + primeiro)?.focus());
      return;
    }
    const limpo = conferirEmail(r.email).limpo;
    const deNovo = outro.current;
    const t = r.triagem;
    aoCadastrar({ ...r, triagem: { ...t, conte: t.conte?.trim(), tentou: t.tentou?.trim() }, empresa: r.empresa.trim(), contato: r.contato.trim(), cargo: r.cargo.trim(), cidade: r.cidade.trim(), nota: r.nota.trim(), whatsapp: formatarTelefone(r.whatsapp), email: limpo ?? '' }, deNovo);
    outro.current = false;
    setEmailVisto(false);
    // "Cadastrar mais um": a gaveta fica aberta, e o foco volta para a empresa
    if (deNovo) setTimeout(() => document.getElementById('novo-empresa')?.focus());
  };

  return (
    <Dialogo aberto={aberta} aoFechar={aoFechar} className="gaveta" rotuloId="novo-lead-titulo">
      <form className="gaveta__form" noValidate onSubmit={enviar}>
        <div className="gaveta__topo">
          <div>
            <h2 className="gaveta__titulo gaveta__titulo--sem-selo" id="novo-lead-titulo">Novo lead</h2>
            <p className="gaveta__subtitulo">Para o lead que chega fora do site: a prospecção, a indicação ou a rede de contatos.</p>
          </div>
          <BotaoIcone icone="fechar" rotulo="Fechar o cadastro" onClick={aoFechar} />
        </div>
        <div className="gaveta__corpo">
          {/* 10.2 · o lead que já existe */}
          {repetido && (
            <Aviso titulo="Esse lead já existe" className="novo-lead__aviso">
              {repetido.empresa} está em {repetido.perdido ? 'Perdidos' : NOMES[repetido.etapa]}, com o {repetido.dono.nome}.{' '}
              <BotaoTexto className="novo-lead__abrir" onClick={() => aoAbrirLead(repetido.id)}>Abrir o lead</BotaoTexto>
            </Aviso>
          )}

          <section className="gaveta__bloco" aria-labelledby="novo-empresa-rotulo">
            <h3 className="gaveta__rotulo" id="novo-empresa-rotulo">A empresa</h3>
            <div className="novo-lead__campos">
              <CampoRotulado rotulo="Empresa" id="novo-empresa" name="empresa" autoComplete="organization" data-foco-inicial="" value={r.empresa} erro={erros.empresa}
                onChange={(e) => campo('empresa', e.target.value)} />
              <div className="janela__dupla">
                <CampoRotulado tipo="selecao" rotulo="Segmento" id="novo-setor" name="setor" valor={r.setor} aoMudar={(v) => campo('setor', v)}
                  opcoes={[...SEGMENTOS.map((s) => ({ valor: s, texto: s }))]} />
                <CampoRotulado tipo="selecao" rotulo="Pessoas na empresa" id="novo-equipe" name="equipe" valor={r.equipe} aoMudar={(v) => campo('equipe', v)}
                  opcoes={[...EQUIPES.map((s) => ({ valor: s, texto: s }))]} />
              </div>
              <CampoRotulado rotulo="Cidade" id="novo-cidade" name="cidade" placeholder="Campinas, SP" value={r.cidade} onChange={(e) => campo('cidade', e.target.value)} />
            </div>
          </section>

          <section className="gaveta__bloco" aria-labelledby="novo-contato-rotulo">
            <h3 className="gaveta__rotulo" id="novo-contato-rotulo">O contato</h3>
            <div className="novo-lead__campos">
              <div className="janela__dupla">
                <CampoRotulado rotulo="Nome" id="novo-contato" name="contato" autoComplete="name" value={r.contato} erro={erros.contato}
                  onChange={(e) => campo('contato', e.target.value)} />
                <CampoRotulado rotulo="Cargo" id="novo-cargo" name="cargo" placeholder="Sócia, gerente…" value={r.cargo} onChange={(e) => campo('cargo', e.target.value)} />
              </div>
              <CampoRotulado rotulo="WhatsApp" id="novo-whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(11) 91234-5678"
                value={r.whatsapp} erro={erros.whatsapp} ajuda="Ou o e-mail: um dos dois basta."
                onChange={(e) => campo('whatsapp', formatarTelefone(e.target.value))} />
              <CampoRotulado rotulo="E-mail" id="novo-email" name="email" type="email" autoComplete="email" autoCapitalize="off" spellCheck={false} placeholder="nome@empresa.com.br"
                value={r.email} erro={erros.email}
                ajuda={sugestao ? <>Você quis dizer {sugestao}? <BotaoTexto className="novo-lead__usar" onClick={() => campo('email', sugestao)}>Usar {sugestao}</BotaoTexto></> : undefined}
                onBlur={() => setEmailVisto(true)}
                onChange={(e) => { campo('email', e.target.value); setEmailVisto(false); }} />
            </div>
          </section>

          {/* 10.4 · as respostas do quiz de triagem do site, para o lead cadastrado à mão ter as mesmas informações */}
          <section className="gaveta__bloco" aria-labelledby="novo-triagem-rotulo">
            <h3 className="gaveta__rotulo" id="novo-triagem-rotulo">A triagem</h3>
            <p className="novo-lead__explica">As mesmas perguntas do quiz do site. Preencha o que já souber; dá para completar depois da conversa.</p>
            <div className="novo-lead__campos">
              <CampoRotulado tipo="selecao" rotulo="Por onde começou" id="novo-entrada" name="entrada" valor={r.triagem.entrada} aoMudar={(v) => resposta('entrada', v)} opcoes={escolhas(PORTAS)} />
              <CampoRotulado tipo="selecao" rotulo="A maior dor hoje" id="novo-dor" name="dor" valor={r.triagem.dor} aoMudar={(v) => resposta('dor', v)} opcoes={escolhas(DORES)} />
              <CampoRotulado tipo="longo" rotulo="Como a dor aparece no dia a dia" id="novo-conte" name="conte" rows={3} value={r.triagem.conte}
                ajuda="Com as palavras do lead, ou o que ele quer construir." onChange={(e) => resposta('conte', e.target.value)} />
              <div className="janela__dupla">
                <CampoRotulado tipo="selecao" rotulo="Quem decide" id="novo-decisor" name="decisor" valor={r.triagem.decisor} aoMudar={(v) => resposta('decisor', v)} opcoes={escolhas(DECISORES)} />
                <CampoRotulado tipo="selecao" rotulo="Quando quer resolver" id="novo-momento" name="momento" valor={r.triagem.momento} aoMudar={(v) => resposta('momento', v)} opcoes={escolhas(MOMENTOS)} />
              </div>
              <CampoRotulado tipo="selecao" rotulo="Investimento" id="novo-investimento" name="investimento" valor={r.triagem.investimento} aoMudar={(v) => resposta('investimento', v)} opcoes={escolhas(INVESTIMENTOS)} />
              <CampoRotulado tipo="longo" rotulo="O que já tentou e não funcionou" id="novo-tentou" name="tentou" rows={2} value={r.triagem.tentou} onChange={(e) => resposta('tentou', e.target.value)} />
              {/* a classificação do quiz, com as pessoas na empresa, quem decide e o momento (RN-10.10) */}
              {resultado && (
                <div className="novo-lead__resultado" role="status">
                  <Selo tom={RESULTADOS[resultado].tom}>{RESULTADOS[resultado].texto}</Selo>
                  <span>{RESULTADOS[resultado].explica}</span>
                  {resultado === 'qualificado' && r.etapa !== 'qualificado' && (
                    <BotaoTexto className="novo-lead__usar" onClick={() => campo('etapa', 'qualificado')}>Pôr em Qualificado</BotaoTexto>
                  )}
                </div>
              )}
            </div>
          </section>

          <section className="gaveta__bloco" aria-labelledby="novo-funil-rotulo">
            <h3 className="gaveta__rotulo" id="novo-funil-rotulo">No funil</h3>
            <div className="novo-lead__campos">
              <div className="janela__dupla">
                <CampoRotulado tipo="selecao" rotulo="Origem" id="novo-origem" name="origem" valor={r.origem} erro={erros.origem} aoMudar={(v) => campo('origem', v)}
                  opcoes={[...ORIGENS.map((o) => ({ valor: o, texto: o }))]} />
                <CampoRotulado tipo="selecao" rotulo="Dono" id="novo-dono" name="dono" valor={r.dono} aoMudar={(v) => campo('dono', v)}
                  opcoes={[{ valor: 'Victor', texto: 'Victor' }, { valor: 'Gabriel', texto: 'Gabriel' }]} />
              </div>
              <fieldset className="campo-rotulado opcoes">
                <legend className="campo-rotulado__rotulo">Etapa</legend>
                {([['frio', 'Ainda não conversou com a HeptaCore'], ['conversa', 'Já está conversando, como uma indicação que chamou'], ['qualificado', 'Já passou pela triagem e tem o perfil para o diagnóstico']] as const).map(([valor, detalhe]) => (
                  <label className="opcao" key={valor}>
                    <input type="radio" name="etapa" value={valor} checked={r.etapa === valor} onChange={() => campo('etapa', valor)} />
                    <span>{NOMES[valor]}</span>
                    <span className="opcao__detalhe">{detalhe}</span>
                  </label>
                ))}
              </fieldset>
              <CampoRotulado tipo="longo" rotulo="O que já sabemos" id="novo-nota" name="nota" rows={4} value={r.nota}
                ajuda="Entra no histórico do lead. Quem indicou, a dor que ele contou, o que combinaram."
                onChange={(e) => campo('nota', e.target.value)} />
            </div>
          </section>
        </div>
        <div className="gaveta__rodape">
          <BotaoTexto className="gaveta__descartar" onClick={aoDescartar}>Descartar</BotaoTexto>
          <Botao tamanho="p" type="submit" onClick={() => { outro.current = true; }}>Cadastrar mais um</Botao>
          <Botao variante="principal" tamanho="p" type="submit" onClick={() => { outro.current = false; }}>
            {repetido ? 'Cadastrar mesmo assim' : 'Cadastrar o lead'}
          </Botao>
        </div>
      </form>
    </Dialogo>
  );
}
