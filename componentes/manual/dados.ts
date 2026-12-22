// Os dados do manual, lidos direto das fontes: a documentação (.md) e os exemplos de cada componente,
// os tokens da marca (tokens.css) e o catálogo dos protótipos (componentes.md). Nada é copiado à mão.
import type { Exemplo } from '../src/manual/tipos';
import tokensCss from '../../marca/design-system/tokens.css?raw';
import catalogoMd from '../../3-design/componentes/componentes.md?raw';

const docs = import.meta.glob<string>('../src/componentes/*/*.md', { query: '?raw', import: 'default', eager: true });
const modulosDeExemplo = import.meta.glob<Exemplo[]>('../src/componentes/*/*.exemplos.tsx', { import: 'exemplos', eager: true });

export type Secao = { titulo: string; corpo: string };

export type Componente = {
  nome: string;
  titulo: string;
  categoria: 'base' | 'composto' | 'layout';
  situacao: string;
  origem: string;
  atualizado: string;
  resumo: string;
  secoes: Secao[];
  exemplos: Exemplo[];
  /** Os nomes do catálogo dos protótipos que este componente substitui (botao, botao-p…). */
  substitui: string[];
};

function lerFrente(md: string) {
  const m = md.match(/^---\n([\s\S]*?)\n---\n?/);
  const dados: Record<string, string> = {};
  if (!m) return { dados, resto: md };
  m[1].split('\n').forEach((linha) => {
    const i = linha.indexOf(':');
    if (i > 0) dados[linha.slice(0, i).trim()] = linha.slice(i + 1).trim();
  });
  return { dados, resto: md.slice(m[0].length) };
}

function lerComponente(caminho: string, md: string): Componente {
  const { dados, resto } = lerFrente(md.replace(/\r\n/g, '\n'));
  const partes = resto.split(/^## /m);
  const cabeca = partes[0].replace(/^# .*\n/m, '').trim();
  const secoes = partes.slice(1).map((p) => {
    const quebra = p.indexOf('\n');
    return { titulo: p.slice(0, quebra).trim(), corpo: p.slice(quebra + 1).trim() };
  });
  const nome = dados.nome ?? caminho.split('/').at(-2)!;
  const exemplos = Object.entries(modulosDeExemplo).find(([c]) => c.includes(`/${nome}/`))?.[1] ?? [];
  const origem = dados.origem ?? '';
  const substitui = (origem.split('·')[1] ?? '')
    .split(/,| e /)
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    nome,
    titulo: dados.titulo ?? nome,
    categoria: (dados.categoria as Componente['categoria']) ?? 'base',
    situacao: dados.situacao ?? 'rascunho',
    origem,
    atualizado: dados.atualizado ?? '',
    resumo: cabeca,
    secoes,
    exemplos,
    substitui,
  };
}

const ORDEM = { base: 0, composto: 1, layout: 2 };
export const componentes: Componente[] = Object.entries(docs)
  .map(([c, md]) => lerComponente(c, md))
  .sort((a, b) => ORDEM[a.categoria] - ORDEM[b.categoria] || a.titulo.localeCompare(b.titulo, 'pt-BR'));

/** Os componentes do protótipo que ainda não foram migrados para o React. */
export type Pendente = { nome: string; descricao: string; react: string };
const migrados = new Set(componentes.flatMap((c) => c.substitui));
export const pendentes: Pendente[] = catalogoMd
  .replace(/\r\n/g, '\n')
  .split('\n')
  .filter((l) => l.startsWith('| **'))
  .map((l) => {
    const col = l.split('|').map((c) => c.trim());
    return { nome: col[1].replace(/\*/g, ''), descricao: col[2], react: col[5]?.replace(/`/g, '') ?? '' };
  })
  .filter((p) => !migrados.has(p.nome));
export const totalDoCatalogo = migrados.size + pendentes.length;

/** Os tokens da marca, com o comentário de cada um, lidos do tokens.css. */
export type Token = { nome: string; valor: string; nota: string };
export const tokens: Token[] = [];
const raiz = tokensCss.slice(tokensCss.indexOf(':root'), tokensCss.indexOf('\n}'));
for (const m of raiz.matchAll(/(--[\w-]+):\s*([^;]+);[ \t]*(?:\/\*\s*([\s\S]*?)\s*\*\/)?/g)) {
  tokens.push({ nome: m[1], valor: m[2].trim(), nota: (m[3] ?? '').replace(/\s+/g, ' ') });
}
export const token = (prefixo: string) => tokens.filter((t) => t.nome.startsWith(prefixo));
