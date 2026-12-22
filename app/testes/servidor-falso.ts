import { vi } from 'vitest';
import type { EstadoDaSessao, Sessao } from '../src/servidor/acesso';
import { acessoDoEmail } from './acessos';

// O servidor de login dos testes, no lugar do src/servidor/acesso.ts: nenhum teste fala com o Supabase de verdade.
// A senha certa é SENHA; um e-mail de cliente (testes/acessos.ts) entra como cliente, e os outros, como administrador.
export const SENHA = 'segredo123';
export const VICTOR: Sessao = { email: 'victor@heptacore.com.br', nome: 'Victor', papel: 'admin' };

let guardada: EstadoDaSessao = null;
let link: string | null = null;
export const comSessao = (s: EstadoDaSessao) => { guardada = s; };
export const comLink = (email: string | null) => { link = email; };

const instante = () => new Promise((r) => setTimeout(r, 30));
export const entrar = vi.fn(async (email: string, senha: string) => {
  await instante();
  if (senha !== SENHA) return { erro: 'credenciais' as const };
  const c = acessoDoEmail(email);
  const sessao: Sessao = c ? { email, nome: c.nome.split(' ')[0], papel: 'cliente', cliente: c.cliente } : { ...VICTOR, email };
  return { sessao };
});
export const sair = vi.fn(async () => {});
export const ouvirSessao = vi.fn((avisar: (s: EstadoDaSessao) => void) => { avisar(guardada); return () => {}; });
export const pedirLink = vi.fn(async (_email: string) => { await instante(); return true; });
export const receberLink = vi.fn();
export const emailDoLink = vi.fn(async () => link);
export const salvarSenha = vi.fn(async (_senha: string): Promise<string | null> => { await instante(); return null; });
