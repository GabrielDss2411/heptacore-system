import { render } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { ProvedorDaSessao } from '../src/casca/Sessao';
import type { EstadoDaSessao } from '../src/servidor/acesso';
import { rotas } from '../src/rotas';
import { VICTOR, comSessao } from './servidor-falso';

/** Abre o app num endereço, com as mesmas rotas do navegador. Quem entrou é o Victor, administrador; para abrir sem login,
 *  passe null, e para abrir como outra pessoa, a sessão dela. */
export function abrir(endereco: string, quem: EstadoDaSessao = VICTOR) {
  comSessao(quem);
  const roteador = createMemoryRouter(rotas, { initialEntries: [endereco] });
  render(
    <ProvedorDaSessao>
      <RouterProvider router={roteador} />
    </ProvedorDaSessao>,
  );
  return roteador;
}
