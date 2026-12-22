import { useSearchParams } from 'react-router';
import { BotaoIcone, Icone } from '@heptacore/componentes';
import { useIr } from './navegar';
import { useCarteira } from '../carteira/ProvedorDaCarteira';
import { useSessao } from './Sessao';

// De qual cliente é o portal (fluxo 14, RN-14.02): o cliente que entrou vê sempre a empresa dele. O administrador vê "como
// o cliente vê" (RN-12.04): o cliente vem do ?cliente= e fica guardado nesta aba, para valer nas outras telas do portal.
// Para o administrador sem ?cliente=, o portal é o da Engenharia Alvo.

const GUARDA = 'heptacore-portal-cliente';

export function usePortal() {
  const [busca] = useSearchParams();
  const { sessao } = useSessao();
  const { clientes } = useCarteira();
  const ehCliente = sessao?.papel === 'cliente';
  let id = ehCliente ? sessao!.cliente! : busca.get('cliente');
  if (!ehCliente) {
    try {
      if (id) sessionStorage.setItem(GUARDA, id);
      else id = sessionStorage.getItem(GUARDA);
    } catch {
      /* sem armazenamento, vale o endereço */
    }
  }
  // o cliente só lê a própria empresa (as regras do banco): a lista dele tem uma empresa só. A equipe, sem empresa no
  // endereço, vê o portal da Engenharia Alvo, ou a primeira da carteira
  const cliente = clientes.find((c) => c.id === id) ?? (ehCliente ? clientes[0] : clientes.find((c) => c.id === 'alvo') ?? clientes[0]);
  const nome = ehCliente ? sessao!.nome : cliente.contato.split(' ')[0];
  return { cliente, nome, comoAdmin: !ehCliente };
}

/** A faixa do administrador que vê o portal como o cliente (RN-12.04), com a volta para a página do cliente. */
export function FaixaDoPortal() {
  const { cliente, comoAdmin } = usePortal();
  const ir = useIr();
  if (!comoAdmin) return null;
  return (
    <div className="portal__faixa" role="note">
      <Icone nome="olho" />
      <span>Você está vendo o portal como a <strong>{cliente.empresa}</strong> vê.</span>
      <a className="tabela__link" {...ir('/clientes/' + cliente.id)}>Voltar para o cliente</a>
    </div>
  );
}

/** A pessoa no pé do menu do portal: o contato do cliente e a empresa. */
export function PessoaDoPortal({ aoSair }: { aoSair: () => void }) {
  const { cliente, nome } = usePortal();
  const ini = cliente.contato.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className="menu-lateral__pessoa">
      <span className="avatar" aria-hidden="true">{ini}</span>
      <span className="menu-lateral__nome">
        <span className="menu-lateral__quem">{nome}</span>
        <span className="menu-lateral__papel">{cliente.empresa}</span>
      </span>
      <BotaoIcone className="menu-lateral__sair" icone="sair" rotulo="Sair do portal" title="Sair" onClick={aoSair} />
    </div>
  );
}
