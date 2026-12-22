import { useId, useRef, useState, type DragEvent, type HTMLAttributes } from 'react';
import { Icone } from '../../icones/Icone';
import { juntar } from '../../utilidades/juntar';
import { BotaoIcone } from '../BotaoIcone/BotaoIcone';
import estilos from './EnvioDeFotos.module.css';

/** Uma foto escolhida: o arquivo, o nome e o endereço da miniatura (vazio quando o navegador não cria a miniatura). */
export type Foto = { id: string; nome: string; tamanho: number; url: string; arquivo?: File };

export type EnvioDeFotosProps = Omit<HTMLAttributes<HTMLFieldSetElement>, 'onChange'> & {
  /** O nome do grupo, em cima ("Fotos"). */
  rotulo: string;
  /** As fotos já escolhidas. O componente é controlado: quem usa guarda a lista. */
  fotos: Foto[];
  /** Recebe a lista nova, com as fotos que entraram ou sem a que saiu. */
  aoMudar: (fotos: Foto[]) => void;
  /** Quantas fotos cabem. Padrão: 5. */
  limite?: number;
  /** O tamanho máximo de cada foto, em MB. Padrão: 5. */
  maximoMb?: number;
  /** O texto de apoio. Padrão: o limite, os tipos e o tamanho ("Até 5 fotos em JPG, PNG ou WebP, com até 5 MB cada."). */
  ajuda?: string;
  /** Um erro do formulário para o grupo inteiro. */
  erro?: string;
};

const TIPOS: Record<string, string> = { 'image/jpeg': 'JPG', 'image/png': 'PNG', 'image/webp': 'WebP' };
let contador = 0;
const miniatura = (f: File) => {
  try {
    return URL.createObjectURL(f);
  } catch {
    return '';
  }
};
/** "1,2 MB" ou "340 KB". */
export const tamanhoLegivel = (bytes: number) =>
  bytes >= 1024 * 1024 ? (bytes / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';

/** As fotos de um pedido: a área de arrastar ou clicar, as miniaturas com o X e o motivo de cada foto que não entrou. Veja EnvioDeFotos.md. */
export function EnvioDeFotos({ rotulo, fotos, aoMudar, limite = 5, maximoMb = 5, ajuda, erro, className, ...resto }: EnvioDeFotosProps) {
  const id = useId();
  const entrada = useRef<HTMLInputElement>(null);
  const [recusadas, setRecusadas] = useState<string[]>([]);
  const [arrastando, setArrastando] = useState(false);
  const cheio = fotos.length >= limite;
  const textoAjuda = ajuda ?? `Até ${limite} fotos em JPG, PNG ou WebP, com até ${maximoMb} MB cada.`;

  function receber(lista: FileList | File[]) {
    const motivos: string[] = [];
    const novas: Foto[] = [];
    for (const f of Array.from(lista)) {
      if (!TIPOS[f.type]) motivos.push(`${f.name} não entrou: só fotos em JPG, PNG ou WebP.`);
      else if (f.size > maximoMb * 1024 * 1024) motivos.push(`${f.name} não entrou: tem ${tamanhoLegivel(f.size)}, e o máximo é ${maximoMb} MB.`);
      else if (fotos.length + novas.length >= limite) motivos.push(`${f.name} não entrou: o limite é de ${limite} fotos.`);
      else novas.push({ id: `foto-${++contador}`, nome: f.name, tamanho: f.size, url: miniatura(f), arquivo: f });
    }
    setRecusadas(motivos);
    if (novas.length) aoMudar([...fotos, ...novas]);
  }

  const soltar = (e: DragEvent) => {
    e.preventDefault();
    setArrastando(false);
    if (!cheio) receber(e.dataTransfer.files);
  };
  const tirar = (foto: Foto) => {
    if (foto.url) try { URL.revokeObjectURL(foto.url); } catch { /* sem miniatura */ }
    setRecusadas([]);
    aoMudar(fotos.filter((x) => x.id !== foto.id));
  };

  return (
    <fieldset className={juntar(estilos.envio, erro && estilos.comErro, className)} aria-describedby={`${id}-ajuda`} {...resto}>
      <legend className={estilos.rotulo}>{rotulo}</legend>
      <div
        className={juntar(estilos.area, arrastando && estilos.arrastando, cheio && estilos.cheia)}
        onDragOver={(e) => { e.preventDefault(); if (!cheio) setArrastando(true); }}
        onDragLeave={() => setArrastando(false)}
        onDrop={soltar}
      >
        <Icone nome="foto" />
        {cheio ? (
          <p className={estilos.chamada}>Você chegou ao limite de {limite} fotos. Tire uma para trocar.</p>
        ) : (
          <p className={estilos.chamada}>
            Arraste as fotos para cá ou{' '}
            <button type="button" className={estilos.escolher} onClick={() => entrada.current?.click()}>
              escolha no computador
            </button>
          </p>
        )}
        <input
          ref={entrada}
          className={estilos.entrada}
          type="file"
          accept={Object.keys(TIPOS).join(',')}
          multiple
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => { if (e.target.files) receber(e.target.files); e.target.value = ''; }}
        />
      </div>
      <p className={estilos.ajuda} id={`${id}-ajuda`}>
        {erro ? <><Icone nome="alerta" />{erro}</> : textoAjuda}
      </p>
      {recusadas.length > 0 && (
        <ul className={estilos.recusadas} role="alert">
          {recusadas.map((m) => <li key={m}><Icone nome="alerta" />{m}</li>)}
        </ul>
      )}
      {fotos.length > 0 && (
        <ul className={estilos.lista} aria-label={`${fotos.length} de ${limite} fotos`}>
          {fotos.map((f) => (
            <li key={f.id} className={estilos.foto}>
              {f.url ? <img src={f.url} alt={f.nome} /> : <span className={estilos.semMiniatura}><Icone nome="foto" /></span>}
              <span className={estilos.nome}>
                <span>{f.nome}</span>
                <span className={estilos.tamanho}>{tamanhoLegivel(f.tamanho)}</span>
              </span>
              <BotaoIcone icone="fechar" rotulo={`Tirar ${f.nome}`} onClick={() => tirar(f)} />
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}
