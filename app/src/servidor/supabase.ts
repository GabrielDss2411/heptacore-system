import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// A conexão com o Supabase da HeptaCore (supabase/LEIA-ME.md). O endereço e a chave publicável vêm do app/.env.local no
// computador e das variáveis do projeto no endereço publicado. A chave secreta nunca entra no app.
export const GUARDA_DO_LOGIN = 'heptacore-sistema-login';
let conexao: SupabaseClient | null = null;

export function supabase() {
  if (conexao) return conexao;
  const endereco = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const chave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
  if (!endereco || !chave) throw new Error('Faltam VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY (veja o supabase/LEIA-ME.md).');
  conexao = createClient(endereco, chave, { auth: { storageKey: GUARDA_DO_LOGIN } });
  return conexao;
}
