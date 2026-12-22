import { useEffect, useRef, useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useMatches, useNavigate, useSearchParams } from 'react-router';
import { BotaoIcone, Icone, type NomeDoIcone } from '@heptacore/componentes';
import { logoAzul, simboloAzul } from './marca';
import { useSessao } from './Sessao';
import { useAvisar } from './AvisoFlutuante';
import { pessoaDoNome } from '../dados/equipe';
import { useSuporte } from '../suporte/ProvedorDoSuporte';
import { FaixaDoPortal, PessoaDoPortal } from './Portal';

// A estrutura das telas de dentro: o menu lateral (fixo no computador, com o botão de recolher ao lado do logo, e em
// gaveta no tablet e no celular), a barra de cima no tablet e no celular, e a página. Os componentes "estrutura" e
// "menu-lateral" do sistema.css. O estado pelo endereço, como no protótipo: ?menu=aberto e ?menu=recolhido.
// Desde 17/12/2026 (fluxo 12), há dois lados: o da equipe (Comercial, Clientes e Operações) e o portal do cliente
// (Projetos, Financeiro, Treinamentos e Suporte). O cliente que abre uma rota da equipe volta para o portal (RN-12.02).

type Item = { para: string; texto: string; icone: NomeDoIcone; quantidade?: number };
type Grupo = { id: string; nome: string; itens: Item[] };
const COMERCIAL: Item[] = [
  { para: '/', texto: 'Início', icone: 'casa' },
  { para: '/leads', texto: 'Leads', icone: 'pessoas' },
  { para: '/funil', texto: 'Funil', icone: 'funil' },
  { para: '/diagnosticos', texto: 'Diagnósticos', icone: 'calendario' },
  { para: '/propostas', texto: 'Propostas', icone: 'documento' },
  { para: '/contratos', texto: 'Contratos', icone: 'contrato' },
  { para: '/financeiro', texto: 'Financeiro', icone: 'dinheiro' },
];
const CLIENTES: Item[] = [{ para: '/clientes', texto: 'Clientes', icone: 'predio' }];
const PORTAL: Item[] = [
  { para: '/portal', texto: 'Projetos', icone: 'maleta' },
  { para: '/portal/financeiro', texto: 'Financeiro', icone: 'dinheiro' },
  { para: '/portal/treinamentos', texto: 'Treinamentos', icone: 'capelo' },
  { para: '/portal/suporte', texto: 'Suporte', icone: 'ticket' },
];

const GUARDA_MENU = 'heptacore-sistema-menu-recolhido';
const telaPequena = () => matchMedia('(max-width: 1024px)').matches;
const lerRecolhido = () => {
  try {
    return localStorage.getItem(GUARDA_MENU) === '1' && !telaPequena();
  } catch {
    return false;
  }
};

/** O que cada rota diz para a estrutura, pelo `handle` da rota: `cheia` tira o limite de largura (o Kanban do funil). */
export type Moldura = { cheia?: boolean };

export function Estrutura({ lado = 'equipe' }: { lado?: 'equipe' | 'portal' }) {
  const [busca] = useSearchParams();
  const local = useLocation();
  const navigate = useNavigate();
  const avisar = useAvisar();
  const { sessao, sair } = useSessao();
  const cheia = useMatches().some((m) => (m.handle as Moldura | undefined)?.cheia);
  const [recolhida, setRecolhida] = useState(() => busca.get('menu') === 'recolhido' || lerRecolhido());
  const [aberto, setAberto] = useState(busca.get('menu') === 'aberto');
  const quemAbriu = useRef<HTMLElement | null>(null);
  const { tickets } = useSuporte();
  const abertos = tickets.filter((t) => t.situacao === 'aberto').length;
  const grupos: Grupo[] = lado === 'portal'
    ? [{ id: 'portal', nome: 'Sua empresa', itens: PORTAL }]
    : [
        { id: 'comercial', nome: 'Comercial', itens: COMERCIAL },
        { id: 'clientes', nome: 'Clientes', itens: CLIENTES },
        { id: 'operacoes', nome: 'Operações', itens: [
          { para: '/operacoes/projetos', texto: 'Projetos', icone: 'maleta' },
          { para: '/operacoes/suporte', texto: 'Suporte', icone: 'ticket', quantidade: abertos },
        ] },
      ];

  // a rota só abre com login (SoComLogin), e o nome vem da sessão
  const pessoa = pessoaDoNome(sessao?.nome ?? '');
  // primeiro a tela de login e depois a saída, para a próxima pessoa não cair na página desta
  const sairDoSistema = async () => {
    await navigate('/entrar');
    await sair();
  };

  const abrirMenu = () => {
    quemAbriu.current = document.activeElement as HTMLElement;
    setAberto(true);
    setTimeout(() => document.querySelector<HTMLElement>('.menu-lateral__recolher')?.focus(), 50);
  };
  const fecharMenu = () => {
    if (!aberto) return;
    setAberto(false);
    quemAbriu.current?.focus?.();
  };
  const recolher = (sim: boolean) => {
    setRecolhida(sim);
    try {
      localStorage.setItem(GUARDA_MENU, sim ? '1' : '0');
    } catch {
      /* sem armazenamento, a escolha vale até recarregar */
    }
  };

  // ao trocar de página, a gaveta do menu fecha
  useEffect(() => setAberto(false), [local.pathname]);
  // no tablet e no celular, o menu é sempre a gaveta inteira
  useEffect(() => {
    const m = matchMedia('(max-width: 1024px)');
    const mudou = () => setRecolhida(m.matches ? false : lerRecolhido());
    m.addEventListener('change', mudou);
    return () => m.removeEventListener('change', mudou);
  }, []);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && fecharMenu();
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  });

  // RN-12.02 · o cliente só entra no portal
  if (lado === 'equipe' && sessao?.papel === 'cliente') return <Navigate to="/portal" replace />;

  const item = ({ para, texto, icone, quantidade }: Item) => (
    <li key={para}>
      <NavLink className="menu-lateral__item" to={para} end={para === '/' || para === '/portal'} title={recolhida ? texto : undefined}>
        <Icone nome={icone} />
        <span className="menu-lateral__texto">{texto}</span>
        {!!quantidade && <span className="menu-lateral__quantidade" aria-label={`${quantidade} ${quantidade === 1 ? 'aberto' : 'abertos'}`}>{quantidade}</span>}
      </NavLink>
    </li>
  );
  const rotuloRecolher = recolhida ? 'Abrir o menu' : 'Recolher o menu';

  return (
    <div className={'estrutura' + (recolhida ? ' recolhida' : '')}>
      <nav className={'menu-lateral' + (aberto ? ' aberto' : '')} aria-label="Menu do sistema">
        <div className="menu-lateral__topo">
          <img className="menu-lateral__logo" src={logoAzul} width={142} height={24} alt="HeptaCore" />
          <img className="menu-lateral__simbolo" src={simboloAzul} width={24} height={24} alt="HeptaCore" />
          <BotaoIcone
            className="menu-lateral__recolher"
            icone="painel-lateral"
            rotulo={rotuloRecolher}
            title={rotuloRecolher}
            aria-expanded={!recolhida}
            onClick={() => (telaPequena() ? fecharMenu() : recolher(!recolhida))}
          />
        </div>
        {grupos.map((g) => (
          <div key={g.id}>
            <p className="menu-lateral__rotulo" id={'menu-' + g.id}>{g.nome}</p>
            <ul className="menu-lateral__grupo" aria-labelledby={'menu-' + g.id}>
              {g.itens.map(item)}
              {/* Configurações fica em Operações (RN-12.03); chega com os próximos fluxos */}
              {g.id === 'operacoes' && (
          <li>
            <a
              className="menu-lateral__item"
              href="#"
              title={recolhida ? 'Configurações' : undefined}
              onClick={(e) => {
                e.preventDefault();
                avisar('Configurações: esta área chega com os próximos fluxos.');
              }}
            >
              <Icone nome="ajustes" />
              <span className="menu-lateral__texto">Configurações</span>
            </a>
          </li>
              )}
            </ul>
          </div>
        ))}
        {lado === 'portal' ? <PessoaDoPortal aoSair={sairDoSistema} /> : (
        <div className="menu-lateral__pessoa">
          <span className="avatar" aria-hidden="true">{pessoa.ini}</span>
          <span className="menu-lateral__nome">
            <span className="menu-lateral__quem">{pessoa.nome}</span>
            <span className="menu-lateral__papel">{pessoa.papel}</span>
          </span>
          <BotaoIcone
            className="menu-lateral__sair"
            icone="sair"
            rotulo="Sair do sistema"
            title="Sair"
            onClick={sairDoSistema}
          />
        </div>
        )}
      </nav>
      <div className={'estrutura__veu' + (aberto ? ' aberto' : '')} onClick={fecharMenu} />

      <div className={'estrutura__pagina' + (cheia ? ' estrutura__pagina--cheia' : '')}>
        {/* a barra de cima, só no tablet e no celular */}
        <header className="estrutura__barra">
          <BotaoIcone icone="menu" rotulo="Abrir o menu" onClick={abrirMenu} />
          <img src={logoAzul} width={142} height={24} alt="HeptaCore" />
        </header>
        {lado === 'portal' && <FaixaDoPortal />}
        <Outlet />
      </div>
    </div>
  );
}
