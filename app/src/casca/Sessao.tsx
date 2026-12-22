import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import * as acesso from '../servidor/acesso';
import type { ErroDoLogin, EstadoDaSessao, Sessao } from '../servidor/acesso';

// A sessão de quem entrou, vinda do Supabase (src/servidor/acesso.ts): o nome, o papel e a empresa saem da tabela perfis
// (RN-12.01, RT-12.01). 'abrindo' é o instante em que o app confere o login guardado neste navegador.
export type { Sessao };
type ValorDaSessao = {
  sessao: Sessao | null;
  situacao: 'abrindo' | 'pronta' | 'falhou';
  entrar: (email: string, senha: string) => Promise<{ sessao: Sessao } | { erro: ErroDoLogin }>;
  sair: () => Promise<void>;
};

const Contexto = createContext<ValorDaSessao | null>(null);

export function ProvedorDaSessao({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoDaSessao | 'abrindo'>('abrindo');
  useEffect(() => acesso.ouvirSessao(setEstado), []);

  const valor: ValorDaSessao = {
    sessao: typeof estado === 'string' ? null : estado,
    situacao: typeof estado === 'string' ? estado : 'pronta',
    entrar: async (email, senha) => {
      const r = await acesso.entrar(email, senha);
      if ('sessao' in r) setEstado(r.sessao);
      return r;
    },
    sair: async () => {
      await acesso.sair();
      setEstado(null);
    },
  };
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSessao() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useSessao precisa do ProvedorDaSessao');
  return valor;
}
