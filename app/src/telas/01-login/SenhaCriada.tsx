import { useNavigate, useSearchParams } from 'react-router';
import { Botao, Icone } from '@heptacore/componentes';
import { Entrada } from '../../casca/Entrada';
import { comEmail } from '../../casca/navegar';

// Fluxo 1 · Login, passo 1.2.4: a senha foi criada.
export function SenhaCriada() {
  const navigate = useNavigate();
  const [busca] = useSearchParams();
  return (
    <Entrada>
      <div className="selo-concluido">
        <Icone nome="check" />
      </div>
      <h1 className="tela__titulo">Senha criada</h1>
      <p className="tela__texto">Use a senha nova para entrar. Por segurança, saímos da sua conta nos outros aparelhos.</p>
      <div className="tela__acao">
        <Botao variante="principal" onClick={() => navigate(comEmail('/entrar', busca.get('email') ?? ''))}>
          Entrar no sistema
        </Botao>
      </div>
    </Entrada>
  );
}
