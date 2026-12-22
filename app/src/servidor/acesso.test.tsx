import { waitFor } from '@testing-library/react';
import { beforeEach, vi } from 'vitest';

// O src/servidor/acesso.ts de verdade, com um Supabase simulado: como cada resposta do servidor vira o que a tela mostra.
vi.unmock('./acesso');
const auth = {
  signInWithPassword: vi.fn(), signOut: vi.fn(), onAuthStateChange: vi.fn(),
  resetPasswordForEmail: vi.fn(), getSession: vi.fn(), updateUser: vi.fn(),
};
const perfil = vi.fn();
vi.mock('./supabase', () => ({
  GUARDA_DO_LOGIN: 'login',
  supabase: () => ({ auth, from: () => ({ select: () => ({ eq: () => ({ maybeSingle: perfil }) }) }) }),
}));
const { entrar, sair, ouvirSessao, pedirLink, receberLink, emailDoLink, salvarSenha } = await vi.importActual<typeof import('./acesso')>('./acesso');

const usuario = { id: 'u1', email: 'ricardo@alvo.com.br' };
const doCliente = { email: usuario.email, nome: 'Ricardo Tavares', papel: 'cliente', clientes: { slug: 'alvo' } };

describe('O login pelo Supabase', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    auth.signOut.mockResolvedValue({ error: null });
    history.replaceState(null, '', '/');
  });

  it('RT-12.01 · o papel e a empresa vêm da tabela perfis', async () => {
    auth.signInWithPassword.mockResolvedValue({ data: { user: usuario }, error: null });
    perfil.mockResolvedValue({ data: doCliente, error: null });
    expect(await entrar(' Ricardo@Alvo.com.br ', 'x')).toEqual({ sessao: { email: usuario.email, nome: 'Ricardo', papel: 'cliente', cliente: 'alvo' } });
    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'ricardo@alvo.com.br', password: 'x' });
  });

  it.each([[400, 'credenciais'], [403, 'credenciais'], [429, 'bloqueio'], [500, 'conexao'], [0, 'conexao']])('RN-1.03 · a recusa %i vira %s', async (status, erro) => {
    auth.signInWithPassword.mockResolvedValue({ data: {}, error: { status } });
    expect(await entrar('a@b.com', 'x')).toEqual({ erro });
  });

  it('o login sem perfil não entra, e a sessão é encerrada', async () => {
    auth.signInWithPassword.mockResolvedValue({ data: { user: usuario }, error: null });
    perfil.mockResolvedValue({ data: null, error: null });
    expect(await entrar('a@b.com', 'x')).toEqual({ erro: 'credenciais' });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('a saída sem internet também apaga o login guardado', async () => {
    localStorage.setItem('login', 'x');
    auth.signOut.mockResolvedValue({ error: { status: 0 } });
    await sair();
    expect(localStorage.getItem('login')).toBeNull();
  });

  it('a saída durante a leitura do perfil vale mais que o perfil que chega depois', async () => {
    let chega!: (v: unknown) => void;
    perfil.mockReturnValue(new Promise((r) => { chega = r; }));
    auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
    const avisar = vi.fn();
    ouvirSessao(avisar);
    const evento = auth.onAuthStateChange.mock.calls[0][0];
    evento('INITIAL_SESSION', { user: usuario });
    await waitFor(() => expect(perfil).toHaveBeenCalled());
    evento('SIGNED_OUT', null);
    chega({ data: doCliente, error: null });
    await new Promise((r) => setTimeout(r, 10));
    expect(avisar.mock.calls).toEqual([[null]]);
  });

  it('RN-1.05 · o limite de e-mails não revela que a conta existe; a queda do servidor aparece', async () => {
    auth.resetPasswordForEmail.mockResolvedValueOnce({ error: { status: 429 } }).mockResolvedValueOnce({ error: { status: 500 } });
    expect(await pedirLink('a@b.com')).toBe(true);
    expect(await pedirLink('a@b.com')).toBe(false);
  });

  it.each(['invite', 'recovery'])('o link de %s abre a tela da senha', async (tipo) => {
    history.replaceState(null, '', `/#access_token=abc&type=${tipo}`);
    receberLink();
    expect(location.pathname).toBe('/senha/nova');
    auth.getSession.mockResolvedValue({ data: { session: { user: usuario } } });
    expect(await emailDoLink()).toBe(usuario.email);
  });

  it('RN-1.06 · o link vencido não vale, nem com um login aberto neste navegador', async () => {
    history.replaceState(null, '', '/#error=access_denied&error_code=otp_expired');
    receberLink();
    expect(location.pathname).toBe('/senha/nova');
    auth.getSession.mockResolvedValue({ data: { session: { user: usuario } } });
    expect(await emailDoLink()).toBeNull();
  });

  it('RN-1.08 · a senha salva encerra a sessão em todos os aparelhos', async () => {
    auth.updateUser.mockResolvedValue({ error: null });
    expect(await salvarSenha('segredo123')).toBeNull();
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'global' });
  });

  it.each([[{ code: 'same_password', status: 422 }, 'igual'], [{ code: 'weak_password', status: 422 }, 'fraca'], [{ status: 403 }, 'vencido'], [{ status: 500 }, 'conexao']])('a recusa da senha %o vira %s', async (error, erro) => {
    auth.updateUser.mockResolvedValue({ error });
    expect(await salvarSenha('segredo123')).toBe(erro);
    expect(auth.signOut).not.toHaveBeenCalled();
  });
});
