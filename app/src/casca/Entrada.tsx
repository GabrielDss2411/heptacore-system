import type { ReactNode } from 'react';
import { logoAzul, logoBranco } from './marca';
import { Mosaico } from './Mosaico';
import { useIr } from './navegar';

/** A tela dividida das telas de entrada (o login e a senha nova): o formulário à esquerda e o painel da marca à direita,
 *  com o azul e as ondas de caracteres. O painel some no tablet e no celular (componente "entrada" do sistema.css). */
export function Entrada({ children }: { children: ReactNode }) {
  const ir = useIr();
  return (
    <div className="entrada">
      <main className="entrada__lado">
        <a className="entrada__logo" {...ir('/entrar')}>
          <img src={logoAzul} width={142} height={24} alt="HeptaCore, ir para o login" />
        </a>
        <div className="entrada__miolo">{children}</div>
        <p className="entrada__rodape">Acesso só para a equipe da HeptaCore.</p>
      </main>
      <aside className="entrada__painel" aria-hidden="true">
        <Mosaico className="entrada__fundo" dados={{ estilo: 'caracteres', forma: 'ondas', cores: 'sobre-azul', anima: true, celula: '13', semente: '3' }} />
        <div className="entrada__marca">
          <img src={logoBranco} width={142} height={24} alt="" />
          <span className="entrada__rotulo">Sistema interno da equipe</span>
        </div>
      </aside>
    </div>
  );
}
