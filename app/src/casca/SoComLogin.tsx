import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useSessao } from './Sessao';

/** As telas de dentro só abrem com login. Sem sessão, a pessoa vai para o login e depois volta para cá (RN-1.10). O
 *  endereço de volta vai no estado da navegação, e não no link, para ninguém mandar um link que leva para outro site. */
export function SoComLogin({ children }: { children?: ReactNode }) {
  const { sessao, situacao } = useSessao();
  const { pathname, search } = useLocation();
  if (situacao === 'abrindo') return <p className="tela__texto" role="status">Abrindo o sistema…</p>;
  if (!sessao) return <Navigate to={situacao === 'falhou' ? '/entrar?erro=conexao' : '/entrar'} state={{ de: pathname + search }} replace />;
  return children ?? <Outlet />;
}
