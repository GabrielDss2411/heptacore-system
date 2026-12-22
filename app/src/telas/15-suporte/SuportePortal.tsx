import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Botao, Icone, type Foto } from '@heptacore/componentes';
import { Abas } from '../../casca/Abas';
import { usePortal } from '../../casca/Portal';
import { useCarteira } from '../../carteira/ProvedorDaCarteira';
import { focarQuemAbriu } from '../../carteira/Ficha';
import { useSuporte } from '../../suporte/ProvedorDoSuporte';
import { GavetaDoTicket } from '../../suporte/GavetaDoTicket';
import { GavetaNovoTicket } from '../../suporte/GavetaNovoTicket';
import { TabelaDeTickets } from '../../suporte/TabelaDeTickets';
import { PEDIDO_VAZIO, ordemDoCliente, type PedidoDeTicket } from '../../suporte/regras';

// Fluxo 15 · O suporte, no portal do cliente (15.1 e 15.4): os tickets da empresa, com as abas Em aberto e Concluídos, e o
// "Abrir um ticket", que abre a gaveta do pedido. Os estados pelo endereço: ?novo=1 (a gaveta aberta), &verificar=1 (os
// erros), ?aba=concluidos, ?ticket=TK-0005 (o ticket só para ler), ?cliente= e ?estado=vazio.

export function SuportePortal() {
  const [busca, setBusca] = useSearchParams();
  const { cliente: c } = usePortal();
  const { projetos: todos, areas } = useCarteira();
  const { tickets: todosT, criar } = useSuporte();
  const projetos = todos.filter((x) => x.cliente === c.id);
  const tickets = busca.get('estado') === 'vazio' ? [] : todosT.filter((t) => t.cliente === c.id).sort(ordemDoCliente);
  const aba = busca.get('aba') === 'concluidos' ? 'concluidos' : 'aberto';
  const vistos = tickets.filter((t) => (aba === 'concluidos' ? t.situacao === 'concluido' : t.situacao !== 'concluido'));
  // RN-15.02 · com um projeto só, ele já vem escolhido
  const vazio = (): PedidoDeTicket => ({ ...PEDIDO_VAZIO, projeto: projetos.length === 1 ? projetos[0].id : '' });
  const [pedido, setPedido] = useState<PedidoDeTicket>(vazio);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [novo, setNovo] = useState(busca.get('novo') === '1');
  const [aberto, setAberto] = useState<string | null>(busca.get('ticket'));
  useEffect(() => { document.title = `Suporte · ${c.empresa} · HeptaCore`; }, [c.empresa]);
  useEffect(() => { setPedido(vazio()); }, [c.id]);

  const mudar = (pares: Record<string, string>) => {
    const n = new URLSearchParams(busca);
    for (const [k, v] of Object.entries(pares)) if (v) n.set(k, v); else n.delete(k);
    setBusca(n, { replace: true });
  };
  const fecharNovo = () => { setNovo(false); mudar({ novo: '', verificar: '' }); setTimeout(() => document.getElementById('abrir-ticket')?.focus()); };
  // sem await: com o servidor falso dos testes, a gaveta fecha na mesma hora
  const enviar = () =>
    criar(pedido, fotos).then((t) => {
      // sem o ticket, a gaveta continua aberta com o que foi preenchido, e o aviso diz o que fazer
      if (!t) return;
      setPedido(vazio());
      setFotos([]);
      mudar({ aba: '', novo: '', verificar: '' });
      setNovo(false);
      setTimeout(() => document.getElementById('abrir-ticket')?.focus());
    });
  const t = aberto ? tickets.find((x) => x.codigo === aberto) : undefined;
  const fecharTicket = () => { const k = aberto; setAberto(null); mudar({ ticket: '' }); focarQuemAbriu(k); };

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Suporte</h1>
          <p className="pagina__texto">Peça um ajuste, conte um erro ou tire uma dúvida sobre o seu sistema. Cada pedido vira um ticket, e você acompanha a situação por aqui.</p>
        </div>
        <Botao id="abrir-ticket" variante="principal" icone="mais" onClick={() => { setNovo(true); mudar({ novo: '1' }); }}>Abrir um ticket</Botao>
      </div>
      <section className="painel" aria-labelledby="titulo-meus-tickets">
        <div className="painel__topo">
          <h2 className="visualmente-escondido" id="titulo-meus-tickets">Os seus tickets</h2>
          {tickets.length > 0 && (
            <Abas rotulo="Os tickets por situação" escolhida={aba} aoEscolher={(v) => mudar({ aba: v === 'aberto' ? '' : v })}
              abas={[
                { valor: 'aberto', texto: 'Em aberto', quantidade: tickets.filter((x) => x.situacao !== 'concluido').length },
                { valor: 'concluidos', texto: 'Concluídos', quantidade: tickets.filter((x) => x.situacao === 'concluido').length },
              ]} />
          )}
        </div>
        {/* 15.4.3 · sem tickets */}
        {tickets.length === 0 ? (
          <div className="tabela__vazio">
            <Icone nome="ticket" />
            <strong>Nenhum ticket ainda</strong>
            <p>Precisa de um ajuste ou achou um erro? Abra um ticket e a equipe recebe na hora.</p>
          </div>
        ) : (
          <>
            <TabelaDeTickets tickets={vistos} projetos={projetos} mostrarProjeto={projetos.length > 1} abrir={(k) => { setAberto(k); mudar({ ticket: k }); }} />
            {vistos.length === 0 && (
              <div className="tabela__vazio">
                <strong>{aba === 'aberto' ? 'Nenhum ticket em aberto' : 'Nenhum ticket concluído ainda'}</strong>
                <p>{aba === 'aberto' ? 'Tudo o que você pediu já foi feito.' : 'Quando a equipe concluir um pedido, ele aparece aqui.'}</p>
              </div>
            )}
          </>
        )}
      </section>

      <GavetaNovoTicket aberta={novo} projetos={projetos} areas={areas} pedido={pedido} mudar={setPedido} fotos={fotos} mudarFotos={setFotos}
        verificar={busca.get('verificar') === '1'} aoFechar={fecharNovo} aoEnviar={enviar}
        aoDescartar={() => { setPedido(vazio()); setFotos([]); fecharNovo(); }} />
      <GavetaDoTicket ticket={t} projeto={projetos.find((p) => p.id === t?.projeto)} aoFechar={fecharTicket} />
    </main>
  );
}
