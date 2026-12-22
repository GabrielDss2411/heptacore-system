import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import './estilos/app.css';
import { favicon } from './casca/marca';
import { ProvedorDaSessao } from './casca/Sessao';
import { criarRoteador } from './rotas';
import { receberLink } from './servidor/acesso';

// o link do convite e o da senha nova abrem a tela da senha, antes de as rotas lerem o endereço
receberLink();

const icone = document.createElement('link');
icone.rel = 'icon';
icone.href = favicon;
document.head.append(icone);

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <ProvedorDaSessao>
      <RouterProvider router={criarRoteador()} />
    </ProvedorDaSessao>
  </StrictMode>,
);
