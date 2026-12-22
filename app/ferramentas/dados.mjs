// Gera os dados do app (src/dados/*.ts) a partir dos dados do protótipo (../4-prototipo/sistema/dados/*.js).
// Enquanto o protótipo e o app andam juntos, os dados têm uma fonte só: mudou no protótipo, rode `npm run dados`.
// Quando o backend chegar, este script e os arquivos gerados saem, e a camada src/dados/api.ts passa a chamar a API.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const aqui = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const origem = path.resolve(aqui, '../../4-prototipo/sistema/dados');
const destino = path.resolve(aqui, '../src/dados');

const contexto = { window: {} };
vm.createContext(contexto);
for (const arquivo of ['leads.js', 'clientes.js', 'relacionamento.js']) {
  vm.runInContext(fs.readFileSync(path.join(origem, arquivo), 'utf8'), contexto, { filename: arquivo });
}
const w = contexto.window;

const cabecalho = (de) =>
  `// Gerado de 4-prototipo/sistema/dados/${de} pelo \`npm run dados\` (app/ferramentas/dados.mjs): não edite à mão.\n` +
  `// Todos são fictícios (lista "Dados fictícios" do marca/briefing.md). Na stack, isto vira a API.\n`;
const json = (v) => JSON.stringify(v, null, 1);

const saidas = {
  'leads.ts': `${cabecalho('leads.js')}import type { Lead } from './tipos';\n\nexport const LEADS: Lead[] = ${json(w.LEADS)};\n`,
  'clientes.ts':
    `${cabecalho('clientes.js')}import type { Cliente, Contrato, Projeto } from './tipos';\n\n` +
    `export const CLIENTES: Cliente[] = ${json(w.CLIENTES)};\n\n` +
    `export const PROJETOS: Projeto[] = ${json(w.PROJETOS)};\n\n` +
    `export const CONTRATOS: Contrato[] = ${json(w.CONTRATOS)};\n`,
  'relacionamento.ts':
    `${cabecalho('relacionamento.js')}import type { MensagemPronta, Relacionamento } from './tipos';\n\n` +
    `export const RELACIONAMENTO: Record<string, Relacionamento> = ${json(w.RELACIONAMENTO)};\n\n` +
    `export const MENSAGENS_PRONTAS: Record<string, MensagemPronta> = ${json(w.MENSAGENS_PRONTAS)};\n`,
};
for (const [nome, texto] of Object.entries(saidas)) {
  fs.writeFileSync(path.join(destino, nome), texto);
  console.log('src/dados/' + nome, Math.round(texto.length / 1024) + ' KB');
}
