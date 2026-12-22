import { MENSAGENS_PRONTAS } from '../dados/relacionamento';
import type { Cliente, Projeto, Relacionamento } from '../dados/tipos';
import { dataCurta, dataDe } from '../leads/regras';
import { HOJE_ISO, primeiroNome, saude } from './regras';

// As mensagens prontas do WhatsApp para a situação do cliente (comercial:vendas/whatsapp/mensagens.md), com o que o sistema
// já sabe preenchido: o nome, a empresa, o setor, o resultado, a data da entrega e o sinal que piorou. O que ele não sabe fica
// entre colchetes, para quem envia completar.

const SINAL_NA_MENSAGEM = {
  uso: 'a equipe está usando menos o sistema',
  resultado: 'o número ainda não mudou',
  resposta: 'as respostas estão demorando',
  relacao: 'alguma coisa não está agradando',
};

export type MensagemPreenchida = { codigo: string; nome: string; quando: string; texto: string };

export function prontasDe(c: Cliente, r: Relacionamento, projetos: Projeto[]): MensagemPreenchida[] {
  const enviadas = new Set(r.mensagens.map((m) => m.codigo + m.data));
  const codigos: string[] = [];
  if (c.fase === 'inicio') codigos.push('W21');
  if (projetos.some((x) => x.cliente === c.id && x.espera && x.fase < 5)) codigos.push('W22');
  if (saude(c).ligar) codigos.push('W25');
  if (c.primeiroGanho && !r.mensagens.some((m) => m.codigo === 'W24')) codigos.push('W24');
  if (c.primeiroGanho) codigos.push('W26');
  const entrega = projetos.find((x) => x.cliente === c.id && x.fase < 5);
  const resultado = c.primeiroGanho ? c.primeiroGanho.replace(/\.$/, '').replace(/^./, (x) => x.toLowerCase()) : '[o resultado]';
  const chaves = Object.keys(c.saude) as (keyof Cliente['saude'])[];
  const ruins = chaves.filter((k) => c.saude[k] !== 'verde').sort((a, b) => Number(c.saude[b] === 'vermelho') - Number(c.saude[a] === 'vermelho'));
  const valores: Record<string, string> = {
    nome: primeiroNome(c.contato),
    empresa: c.empresa,
    setor: c.setor.toLowerCase(),
    resultado,
    entrega: entrega ? dataCurta(dataDe(entrega.prazo)) : '[a data]',
    sinal: ruins.length ? SINAL_NA_MENSAGEM[ruins[0]] : '[o que você notou]',
  };
  return codigos
    .filter((k) => MENSAGENS_PRONTAS[k] && !enviadas.has(k + HOJE_ISO))
    .map((k) => ({ codigo: k, ...MENSAGENS_PRONTAS[k], texto: MENSAGENS_PRONTAS[k].texto.replace(/\{\{(\w+)\}\}/g, (_, v: string) => valores[v] ?? `[${v}]`) }));
}
