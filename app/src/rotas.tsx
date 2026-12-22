import { Navigate, Outlet, createBrowserRouter } from 'react-router';
import { ProvedorDoAviso } from './casca/AvisoFlutuante';
import { Estrutura, type Moldura } from './casca/Estrutura';
import { SoComLogin } from './casca/SoComLogin';
import { Login } from './telas/01-login/Login';
import { SenhaPedir } from './telas/01-login/SenhaPedir';
import { SenhaEnviada } from './telas/01-login/SenhaEnviada';
import { SenhaNova } from './telas/01-login/SenhaNova';
import { SenhaCriada } from './telas/01-login/SenhaCriada';
import { Inicio } from './telas/02-inicio/Inicio';
import { Funil } from './telas/03-funil/Funil';
import { Leads } from './telas/04-leads/Leads';
import { Diagnosticos } from './telas/05-diagnosticos/Diagnosticos';
import { Propostas } from './telas/06-propostas/Propostas';
import { ProvedorDosLeads } from './leads/ProvedorDosLeads';
import { ProvedorDaCarteira } from './carteira/ProvedorDaCarteira';
import { Clientes } from './telas/07-clientes/Clientes';
import { ClientePagina } from './telas/07-clientes/ClientePagina';
import { Projetos } from './telas/08-projetos/Projetos';
import { Contratos } from './telas/09-contratos/Contratos';
import { ProjetoPagina } from './telas/13-projeto-do-cliente/ProjetoPagina';
import { PortalProjetos } from './telas/14-portal-do-cliente/PortalProjetos';
import { PortalFinanceiro } from './telas/14-portal-do-cliente/PortalFinanceiro';
import { PortalTreinamentos } from './telas/14-portal-do-cliente/PortalTreinamentos';
import { Suporte } from './telas/15-suporte/Suporte';
import { SuportePortal } from './telas/15-suporte/SuportePortal';
import { ProvedorDoSuporte } from './suporte/ProvedorDoSuporte';
import { Financeiro } from './telas/11-financeiro/Financeiro';

// As rotas do sistema: cada tela do protótipo (4-prototipo/sistema/telas/) vira uma rota, e os estados que o protótipo
// lia do endereço (?aba=, ?gaveta=, ?estado=vazio...) continuam no endereço, para o mesmo link mostrar o mesmo estado.
const cheia: Moldura = { cheia: true };

export const rotas = [
  {
    element: (
      <ProvedorDoAviso>
        <Outlet />
      </ProvedorDoAviso>
    ),
    children: [
      { path: '/entrar', element: <Login /> },
      { path: '/senha/pedir', element: <SenhaPedir /> },
      { path: '/senha/enviada', element: <SenhaEnviada /> },
      { path: '/senha/nova', element: <SenhaNova /> },
      { path: '/senha/criada', element: <SenhaCriada /> },
      // um endereço que não existe volta para o começo
      { path: '*', element: <Navigate to="/" replace /> },
      {
        // daqui para baixo, só com login (RN-1.10)
        // os tickets (fluxo 15) valem para o portal e para a equipe: o ticket aberto no portal já está na fila. Eles só
        // carregam depois do login, porque o banco só mostra os tickets a quem entrou
        element: (
          <SoComLogin>
            <ProvedorDoSuporte />
          </SoComLogin>
        ),
        children: [
          {
            element: <Estrutura />,
            children: [
              { path: '/', element: <Inicio /> },
              {
                // os leads de verdade ficam num provedor só, com a gaveta e as janelas, para o funil, a lista, os diagnósticos e as propostas
                element: <ProvedorDosLeads />,
                children: [
                  { path: '/funil', handle: cheia, element: <Funil /> },
                  { path: '/leads', element: <Leads /> },
                  { path: '/diagnosticos', element: <Diagnosticos /> },
                  { path: '/propostas', element: <Propostas /> },
                ],
              },
              {
                // a carteira (os clientes, os projetos e os contratos) fica num provedor só, para as quatro telas
                element: <ProvedorDaCarteira />,
                children: [
                  { path: '/clientes', element: <Clientes /> },
                  { path: '/clientes/:id', element: <ClientePagina /> },
                  { path: '/clientes/:id/projetos/:projeto', element: <ProjetoPagina /> },
                  { path: '/contratos', element: <Contratos /> },
                  // o financeiro lê as parcelas dos contratos, por isso fica na carteira (RN-11.06)
                  { path: '/financeiro', element: <Financeiro /> },
                  // Operações (fluxo 12): os projetos internos e a fila do suporte
                  { path: '/operacoes/projetos', element: <Projetos /> },
                  { path: '/operacoes/suporte', element: <Suporte /> },
                ],
              },
              // desde 17/12/2026, os projetos dos clientes ficam no cliente, e /projetos vai para os internos (RN-12.05)
              { path: '/projetos', element: <Navigate to="/operacoes/projetos" replace /> },
            ],
          },
          {
            // o portal do cliente (fluxo 14), com o menu dele
            element: <ProvedorDaCarteira />,
            children: [
              {
                element: <Estrutura lado="portal" />,
                children: [
                  { path: '/portal', element: <PortalProjetos /> },
                  { path: '/portal/financeiro', element: <PortalFinanceiro /> },
                  { path: '/portal/treinamentos', element: <PortalTreinamentos /> },
                  { path: '/portal/suporte', element: <SuportePortal /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

export const criarRoteador = () => createBrowserRouter(rotas);
