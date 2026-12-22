import { useState } from 'react';
import { juntar } from '../../utilidades/juntar';
import estilos from './GraficoBarras.module.css';

/** Uma série do gráfico: o nome na legenda e o tom das barras. */
export type SerieDoGrafico = {
  /** O nome da série, na legenda e no resumo ("Entradas", "Saídas"). */
  nome: string;
  /** O tom das barras: `destaque` (o azul da marca, para o que importa mais) ou `neutro` (o cinza, para a comparação). */
  tom: 'destaque' | 'neutro';
};

/** Um grupo do gráfico: um período, com um valor para cada série, na mesma ordem das séries. */
export type GrupoDoGrafico = {
  /** O rótulo curto, embaixo das barras ("Out"). */
  rotulo: string;
  /** O nome inteiro, no resumo e no leitor de tela ("Outubro de 2026"). Sem ele, vale o rótulo. */
  nome?: string;
  /** Um valor por série, na ordem das séries. */
  valores: number[];
  /** Uma linha a mais no resumo, depois das séries, como o resultado do mês. */
  extra?: { rotulo: string; valor: string; alerta?: boolean };
};

export type GraficoBarrasProps = {
  /** O que o gráfico mostra, para o leitor de tela ("Entradas e saídas dos últimos 6 meses"). Obrigatório. */
  titulo: string;
  series: SerieDoGrafico[];
  grupos: GrupoDoGrafico[];
  /** Como cada valor aparece no eixo e no resumo (em reais, em horas). O padrão é o número com o separador brasileiro. */
  formatar?: (valor: number) => string;
  /** O formato curto do eixo (R$ 12 mil). Sem ele, vale o `formatar`. */
  formatarEixo?: (valor: number) => string;
  /** O grupo escolhido, marcado no gráfico (o mês aberto na página). */
  escolhido?: number;
  /** Chamado com o grupo clicado. Sem ele, os grupos só mostram o resumo, sem virar botão. */
  aoEscolher?: (indice: number) => void;
  /** A altura da área das barras, em px. O padrão é 200. */
  altura?: number;
  className?: string;
};

const numero = (v: number) => v.toLocaleString('pt-BR');

/** O teto do eixo: o maior valor arredondado para cima num número redondo (1, 2, 2,5 ou 5 vezes uma potência de 10). */
export function tetoDoEixo(maior: number) {
  if (maior <= 0) return 1;
  const potencia = 10 ** Math.floor(Math.log10(maior));
  const passo = [1, 2, 2.5, 5, 10].find((p) => p * potencia >= maior)!;
  return passo * potencia;
}

/** As barras de duas ou mais séries lado a lado, um grupo por período, com o resumo do grupo no foco. Veja GraficoBarras.md. */
export function GraficoBarras({ titulo, series, grupos, formatar = numero, formatarEixo, escolhido, aoEscolher, altura = 200, className }: GraficoBarrasProps) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const teto = tetoDoEixo(Math.max(0, ...grupos.flatMap((g) => g.valores)));
  const eixo = formatarEixo ?? formatar;
  const resumo = (g: GrupoDoGrafico) =>
    [g.nome ?? g.rotulo, ...series.map((s, i) => `${s.nome} ${formatar(g.valores[i] ?? 0)}`), g.extra && `${g.extra.rotulo} ${g.extra.valor}`].filter(Boolean).join(', ');

  return (
    <figure className={juntar(estilos.grafico, className)} aria-label={titulo} style={{ ['--altura' as string]: altura + 'px' }}>
      <ul className={estilos.legenda} aria-hidden="true">
        {series.map((s) => (
          <li key={s.nome}><span className={juntar(estilos.marca, estilos[s.tom])} />{s.nome}</li>
        ))}
      </ul>
      <div className={estilos.area}>
        <div className={estilos.eixo} aria-hidden="true">
          {[1, 0.5, 0].map((f) => (
            <span key={f} className={estilos.linha} style={{ bottom: f * 100 + '%' }}><span>{eixo(teto * f)}</span></span>
          ))}
        </div>
        <ol className={estilos.grupos}>
          {grupos.map((g, i) => {
            const barras = (
              <>
                <span className={estilos.barras} aria-hidden="true">
                  {series.map((s, j) => (
                    <span key={s.nome} className={juntar(estilos.barra, estilos[s.tom])} style={{ height: ((g.valores[j] ?? 0) / teto) * 100 + '%' }} />
                  ))}
                </span>
                <span className={estilos.rotulo} aria-hidden="true">{g.rotulo}</span>
              </>
            );
            const props = {
              className: juntar(estilos.grupo, i === escolhido && estilos.escolhido, i === ativo && estilos.ativo),
              onMouseEnter: () => setAtivo(i),
              onMouseLeave: () => setAtivo(null),
              onFocus: () => setAtivo(i),
              onBlur: () => setAtivo(null),
            };
            return (
              <li key={g.rotulo + i} className={estilos.item}>
                {aoEscolher ? (
                  <button type="button" {...props} aria-label={resumo(g)} aria-current={i === escolhido ? 'true' : undefined} onClick={() => aoEscolher(i)}>{barras}</button>
                ) : (
                  <span {...props} tabIndex={0} role="img" aria-label={resumo(g)}>{barras}</span>
                )}
                {i === ativo && (
                  <span className={juntar(estilos.resumo, i > grupos.length / 2 && estilos.resumoEsquerda)} aria-hidden="true">
                    <strong>{g.nome ?? g.rotulo}</strong>
                    {series.map((s, j) => (
                      <span key={s.nome} className={estilos.resumoLinha}><span><span className={juntar(estilos.marca, estilos[s.tom])} />{s.nome}</span><span>{formatar(g.valores[j] ?? 0)}</span></span>
                    ))}
                    {g.extra && <span className={juntar(estilos.resumoLinha, estilos.resumoExtra, g.extra.alerta && estilos.alerta)}><span>{g.extra.rotulo}</span><span>{g.extra.valor}</span></span>}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </figure>
  );
}

