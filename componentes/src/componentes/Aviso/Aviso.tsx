import type { HTMLAttributes, ReactNode } from 'react';
import { Icone, type NomeDoIcone } from '../../icones/Icone';
import { juntar } from '../../utilidades/juntar';
import estilos from './Aviso.module.css';

export type AvisoProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** `erro` para o que impediu a ação (borda e ícone vermelhos, lido na hora); `informacao` para o resto. */
  tipo?: 'informacao' | 'erro';
  /** A manchete curta: o que aconteceu ("E-mail ou senha incorretos"). */
  titulo: string;
  /** O que fazer agora. Pode ter um Link no fim. */
  children?: ReactNode;
  /** Troca o ícone padrão do tipo (como o relógio no bloqueio e o sem-conexão na falta de internet). */
  icone?: NomeDoIcone;
};

/** A mensagem que vale para o formulário ou a página inteira, em cima do conteúdo. Veja Aviso.md. */
export function Aviso({ tipo = 'informacao', titulo, children, icone, className, ...resto }: AvisoProps) {
  const ehErro = tipo === 'erro';
  return (
    <div className={juntar(estilos.aviso, ehErro && estilos.erro, className)} role={ehErro ? 'alert' : 'status'} {...resto}>
      <Icone nome={icone ?? (ehErro ? 'alerta' : 'informacao')} />
      <p className={estilos.texto}>
        <strong>{titulo}</strong>
        {children}
      </p>
    </div>
  );
}
