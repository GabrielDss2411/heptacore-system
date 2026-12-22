import { useId, useState, type ReactNode } from 'react';
import { Icone } from '../../icones/Icone';
import { juntar } from '../../utilidades/juntar';
import { Campo, CampoEscolha, CampoLongo, type CampoEscolhaProps, type CampoLongoProps, type CampoProps } from '../Campo/Campo';
import { Selecao, type SelecaoProps } from '../Selecao/Selecao';
import estilos from './CampoRotulado.module.css';

type Comum = {
  /** O nome do campo, sempre visível em cima ("E-mail", "Nota de passagem"). */
  rotulo: string;
  /** O texto de apoio, embaixo: o formato ou para que serve. Some quando há erro. */
  ajuda?: ReactNode;
  /** A mensagem de erro. Substitui a ajuda no mesmo lugar, com o ícone e a borda vermelha; o que foi digitado fica. */
  erro?: string;
  /** Uma ação na linha do rótulo, à direita, como o "Esqueci a senha" (um Link). */
  acao?: ReactNode;
  /** O id do campo. Sem ele, o componente cria um. */
  id?: string;
};

export type CampoRotuladoProps =
  | (Comum & { tipo?: 'linha' } & Omit<CampoProps, 'id' | 'aria-invalid' | 'aria-describedby'>)
  | (Comum & { tipo: 'longo' } & Omit<CampoLongoProps, 'id' | 'aria-invalid' | 'aria-describedby'>)
  | (Comum & { tipo: 'escolha' } & Omit<CampoEscolhaProps, 'id' | 'aria-invalid' | 'aria-describedby'>)
  | (Comum & { tipo: 'selecao' } & Omit<SelecaoProps, 'id' | 'aria-invalid' | 'aria-describedby'>);

/** O campo de um formulário, com o rótulo visível, a ajuda e o erro. Veja CampoRotulado.md. */
export function CampoRotulado(props: CampoRotuladoProps) {
  const { rotulo, ajuda, erro, acao, id, className } = props;
  const idCriado = useId();
  const idCampo = id ?? idCriado;
  const idAjuda = `${idCampo}-ajuda`;
  const temApoio = Boolean(erro || ajuda);
  const ligacao = { id: idCampo, 'aria-invalid': erro ? true : undefined, 'aria-describedby': temApoio ? idAjuda : undefined };

  return (
    <div className={juntar(estilos.campoRotulado, erro && estilos.erro, className)}>
      <div className={estilos.linha}>
        <label className={estilos.rotulo} htmlFor={idCampo}>
          {rotulo}
        </label>
        {acao}
      </div>
      {entrada(props, ligacao)}
      {temApoio && (
        <span className={estilos.ajuda} id={idAjuda}>
          {erro ? (
            <>
              <Icone nome="alerta" />
              {erro}
            </>
          ) : (
            ajuda
          )}
        </span>
      )}
    </div>
  );
}

type Ligacao = { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string };

/** Tira as props do rótulo e deixa só as do campo de baixo. */
function soDoCampo<T extends Comum & { className?: string; tipo?: string }>(props: T) {
  const { rotulo: _r, ajuda: _a, erro: _e, acao: _c, id: _i, className: _n, tipo: _t, ...campo } = props;
  return campo;
}

function entrada(props: CampoRotuladoProps, ligacao: Ligacao) {
  if (props.tipo === 'longo') return <CampoLongo {...soDoCampo(props)} {...ligacao} />;
  if (props.tipo === 'escolha') return <CampoEscolha {...soDoCampo(props)} {...ligacao} />;
  if (props.tipo === 'selecao') return <Selecao {...soDoCampo(props)} {...ligacao} />;
  const campo = soDoCampo(props);
  if (campo.type === 'password') return <CampoSenha {...campo} {...ligacao} />;
  return <Campo {...campo} {...ligacao} />;
}

/** A senha, com o olho que mostra e esconde o que foi digitado. */
function CampoSenha(props: CampoProps) {
  const [mostrando, setMostrando] = useState(false);
  return (
    <div className={estilos.caixa}>
      <Campo {...props} type={mostrando ? 'text' : 'password'} />
      <button
        className={estilos.olho}
        type="button"
        aria-label={mostrando ? 'Esconder a senha' : 'Mostrar a senha'}
        aria-pressed={mostrando}
        aria-controls={props.id}
        onClick={() => setMostrando((m) => !m)}
      >
        <Icone nome={mostrando ? 'olho-riscado' : 'olho'} />
      </button>
    </div>
  );
}
