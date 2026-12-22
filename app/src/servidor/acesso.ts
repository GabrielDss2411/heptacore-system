import type { User } from '@supabase/supabase-js';
import type { Papel } from '../dados/tipos';
import { GUARDA_DO_LOGIN, supabase } from './supabase';

// O login pelo Supabase Auth (fluxos 1 e 11). As telas só conversam com este arquivo, e os testes trocam ele inteiro por
// um servidor falso (testes/servidor-falso.ts). O papel e a empresa vêm da tabela perfis, e nunca do navegador (RT-12.01).
export type Sessao = { email: string; nome: string; papel: Papel; cliente?: string };
export type ErroDoLogin = 'credenciais' | 'bloqueio' | 'conexao';
export type ErroDaSenha = 'vencido' | 'igual' | 'fraca' | 'conexao';
/** O que o app sabe da sessão: 'falhou' é quem tem login guardado, mas o perfil não pôde ser lido. */
export type EstadoDaSessao = Sessao | null | 'falhou';

const GUARDA_DO_LINK = 'heptacore-sistema-link-de-senha';

/** O perfil de quem entrou; null se o login não tem perfil. Uma falha na leitura vira exceção. */
async function lerPerfil(usuario: User): Promise<Sessao | null> {
  const { data, error } = await supabase()
    .from('perfis')
    // perfis e clientes têm duas ligações (a empresa do cliente e o CS do cliente): o nome da ligação diz qual é
    .select('email, nome, papel, clientes!perfis_cliente_id_fkey(slug)')
    .eq('id', usuario.id)
    .maybeSingle<{ email: string; nome: string; papel: Papel; clientes: { slug: string } | null }>();
  if (error) throw error;
  if (!data) return null;
  const sessao: Sessao = { email: data.email, nome: data.nome.split(' ')[0], papel: data.papel };
  if (data.papel === 'cliente') {
    if (!data.clientes) return null;
    sessao.cliente = data.clientes.slug;
  }
  return sessao;
}

export async function entrar(email: string, senha: string): Promise<{ sessao: Sessao } | { erro: ErroDoLogin }> {
  try {
    const { data, error } = await supabase().auth.signInWithPassword({ email: email.trim().toLowerCase(), password: senha });
    if (error) {
      if (error.status === 429) return { erro: 'bloqueio' };
      // a mesma resposta para qualquer recusa do login, para ninguém descobrir quais e-mails têm conta (RN-1.03)
      return { erro: error.status && error.status >= 400 && error.status < 500 ? 'credenciais' : 'conexao' };
    }
    const sessao = await lerPerfil(data.user);
    if (sessao) return { sessao };
    await sair();
    return { erro: 'credenciais' };
  } catch (e) {
    console.error(e);
    return { erro: 'conexao' };
  }
}

/** Sai só deste navegador. Sem internet, o login guardado sai do mesmo jeito. */
export async function sair() {
  try {
    await supabase().auth.signOut({ scope: 'local' });
  } catch (e) {
    console.error(e);
  } finally {
    localStorage.removeItem(GUARDA_DO_LOGIN);
  }
}

/** Avisa a sessão ao abrir e a cada mudança (a saída, outra aba, o login que venceu). Devolve a função que para de ouvir. */
export function ouvirSessao(avisar: (estado: EstadoDaSessao) => void): () => void {
  let vez = 0;
  let atual: string | null = null;
  try {
    const { data } = supabase().auth.onAuthStateChange((evento, login) => {
      if (!login) {
        vez++;
        atual = null;
        avisar(null);
        return;
      }
      // o Supabase repete o SIGNED_IN ao voltar para a aba: só lê de novo quando a pessoa é outra
      if (evento !== 'INITIAL_SESSION' && login.user.id === atual) return;
      atual = login.user.id;
      const minha = ++vez;
      // fora do aviso do Supabase, que não aceita outra chamada dentro dele
      setTimeout(() => {
        lerPerfil(login.user).then(
          (s) => { if (minha === vez) avisar(s); },
          (e) => {
            console.error(e);
            if (minha !== vez) return;
            atual = null;
            avisar('falhou');
          },
        );
      }, 0);
    });
    return () => {
      vez++;
      data.subscription.unsubscribe();
    };
  } catch (e) {
    console.error(e);
    avisar('falhou');
    return () => {};
  }
}

/** Pede o link da senha nova. Só diz se deu para falar com o servidor, e nunca se a conta existe (RN-1.05). */
export async function pedirLink(email: string): Promise<boolean> {
  try {
    const { error } = await supabase().auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${location.origin}/senha/nova` });
    if (!error) return true;
    console.error(error);
    return !!error.status && error.status >= 400 && error.status < 500;
  } catch (e) {
    console.error(e);
    return false;
  }
}

/** Antes das rotas: o link do convite e o da senha nova chegam com os dados depois do #, e os dois abrem a tela da senha. */
export function receberLink() {
  const dados = new URLSearchParams(location.hash.slice(1));
  const tipo = dados.get('type');
  const valido = dados.has('access_token') && (tipo === 'invite' || tipo === 'recovery');
  if (!valido && !dados.has('error_code')) return;
  if (valido) sessionStorage.setItem(GUARDA_DO_LINK, '1');
  else sessionStorage.removeItem(GUARDA_DO_LINK);
  history.replaceState(null, '', '/senha/nova' + location.hash);
}

/** O e-mail da conta do link aberto; null se o link venceu ou já foi usado (RN-1.06). */
export async function emailDoLink(): Promise<string | null> {
  if (!sessionStorage.getItem(GUARDA_DO_LINK)) return null;
  try {
    const { data } = await supabase().auth.getSession();
    return data.session?.user.email ?? null;
  } catch (e) {
    console.error(e);
    return null;
  }
}

/** Grava a senha nova e encerra a sessão em todos os aparelhos (RN-1.08). Devolve o erro, ou null se deu certo. */
export async function salvarSenha(senha: string): Promise<ErroDaSenha | null> {
  try {
    const { error } = await supabase().auth.updateUser({ password: senha });
    if (error) {
      if (error.code === 'same_password') return 'igual';
      if (error.code === 'weak_password') return 'fraca';
      return error.status === 400 || error.status === 401 || error.status === 403 ? 'vencido' : 'conexao';
    }
    sessionStorage.removeItem(GUARDA_DO_LINK);
    const saida = await supabase().auth.signOut({ scope: 'global' });
    if (saida.error) {
      console.error(saida.error);
      await sair();
    }
    return null;
  } catch (e) {
    console.error(e);
    return 'conexao';
  }
}
