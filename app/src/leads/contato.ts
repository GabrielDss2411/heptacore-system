// A conferência do contato de um lead (fluxo 10): a máscara e a validação do WhatsApp, a validação do e-mail com a
// sugestão para os erros de digitação dos provedores comuns, e a procura do lead repetido. As mesmas regras do quiz de
// triagem do site (site:site/script.js, efeito "quiz-em-conversa"), para o lead do site e o cadastrado à mão baterem.

import { semAcento } from './regras';

/** Os DDDs que existem no Brasil (Anatel). */
const DDDS = new Set(
  ('11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 '
    + '61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99').split(' '),
);

/** Os números do telefone, sem o +55 e sem o zero da operadora, até 11 dígitos. */
export function digitosDoTelefone(texto: string): string {
  let d = texto.replace(/\D/g, '');
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  if (d.length > 11 && d.startsWith('0')) d = d.replace(/^0+/, '');
  return d.slice(0, 11);
}

/** "(11) 91234-5678", montado aos poucos enquanto a pessoa digita. */
export function formatarTelefone(texto: string): string {
  const d = digitosDoTelefone(texto);
  if (!d) return '';
  if (d.length <= 2) return '(' + d;
  if (d.length <= 7) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
  return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
}

/** O erro do WhatsApp, ou '' quando ele está certo (ou vazio: o vazio é conferido à parte). */
export function erroDoTelefone(texto: string): string {
  const d = digitosDoTelefone(texto);
  if (!d) return '';
  if (d.length >= 2 && !DDDS.has(d.slice(0, 2))) return `O DDD ${d.slice(0, 2)} não existe. Confira os dois primeiros números.`;
  if (d.length < 10) return 'Faltam números: escreva o DDD e os 9 dígitos do celular, como (11) 91234-5678.';
  if (d.length === 10)
    return /[2-5]/.test(d[2])
      ? 'Esse parece um número fixo. Escreva o WhatsApp, que começa com 9 depois do DDD.'
      : 'Falta um número: o celular tem 9 dígitos depois do DDD, como (11) 91234-5678.';
  if (d[2] !== '9') return 'O celular começa com 9 depois do DDD, como (11) 91234-5678.';
  if (/^(\d)\1+$/.test(d.slice(3)) || d.slice(3) === '12345678') return 'Confira o número: ele parece incompleto ou de teste.';
  return '';
}

const PROVEDORES = ['gmail.com', 'hotmail.com', 'hotmail.com.br', 'outlook.com', 'outlook.com.br', 'live.com', 'msn.com', 'yahoo.com',
  'yahoo.com.br', 'icloud.com', 'uol.com.br', 'bol.com.br', 'terra.com.br', 'ig.com.br', 'globo.com', 'protonmail.com'];

/** Quantas letras separam dois textos: trocar, tirar, pôr ou inverter duas vizinhas conta como uma. */
function distancia(a: string, b: string): number {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) m[i][j] = Math.min(m[i][j], m[i - 2][j - 2] + 1);
    }
  }
  return m[a.length][b.length];
}

/** A conferência do e-mail: o erro, o endereço limpo (o domínio em minúsculas) e a sugestão para um erro de digitação. */
export function conferirEmail(texto: string): { erro: string; limpo?: string; sugestao?: string } {
  const t = texto.trim();
  if (!t) return { erro: '' };
  if (/\s/.test(t)) return { erro: 'Confira o e-mail: ele não pode ter espaços.' };
  const partes = t.split('@');
  if (partes.length < 2) return { erro: 'Falta o @ no e-mail, como nome@empresa.com.br.' };
  if (partes.length > 2) return { erro: 'O e-mail tem mais de um @. Confira o endereço.' };
  const [local, resto] = partes;
  const dominio = resto.toLowerCase();
  if (!local) return { erro: 'Falta o nome antes do @, como nome@empresa.com.br.' };
  if (!dominio) return { erro: 'Falta o domínio depois do @, como nome@empresa.com.br.' };
  if (local.length > 64 || t.length > 254) return { erro: 'O e-mail está longo demais. Confira o endereço.' };
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) || /^\.|\.$|\.\./.test(local))
    return { erro: 'Confira o nome antes do @: ele tem um caractere que não vale num e-mail.' };
  const rotulos = dominio.split('.');
  if (rotulos.length < 2 || rotulos.some((r) => !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(r)))
    return { erro: 'Confira o domínio depois do @, como empresa.com.br.' };
  if (!/^[a-z]{2,}$/.test(rotulos[rotulos.length - 1])) return { erro: 'Confira o fim do e-mail, como .com ou .com.br.' };
  const limpo = local + '@' + dominio;
  let certo = dominio.replace(/\.(con|cmo|cim|cpm|vom|xom|comm|coom|cm|om)$/, '.com').replace(/\.com\.(bt|vr|brr|bf)$/, '.com.br');
  if (!PROVEDORES.includes(certo)) {
    const perto = PROVEDORES.find((p) => {
      const n = distancia(certo, p);
      return n > 0 && n <= (p.length >= 10 ? 2 : 1);
    });
    if (perto) certo = perto;
  }
  return certo !== dominio ? { erro: '', limpo, sugestao: local + '@' + certo } : { erro: '', limpo };
}

/** O nome da empresa para comparar: sem acento, sem maiúscula, sem pontuação e sem a forma da sociedade (Ltda, ME, S/A). */
export function nomeParaComparar(empresa: string): string {
  return semAcento(empresa)
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\b(ltda|me|epp|eireli|sa|s a|cia)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** O lead que já existe com a mesma empresa ou o mesmo WhatsApp (RN-10.04). */
export function procurarRepetido<T extends { empresa: string; whatsapp?: string }>(leads: T[], empresa: string, whatsapp: string): T | undefined {
  const nome = nomeParaComparar(empresa);
  const fone = digitosDoTelefone(whatsapp);
  return leads.find(
    (l) => (nome.length >= 3 && nomeParaComparar(l.empresa) === nome) || (fone.length === 11 && digitosDoTelefone(l.whatsapp ?? '') === fone),
  );
}
