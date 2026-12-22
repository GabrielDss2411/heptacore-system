import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { Icone } from '@heptacore/componentes';
import { usePortal } from '../../casca/Portal';
import { useCarteira } from '../../carteira/ProvedorDaCarteira';
import { ListaDeMateriais } from '../../carteira/ListaDeMateriais';

// Fluxo 14 · O portal do cliente, 14.3 (RN-14.08): os vídeos, os manuais e os documentos de cada projeto, agrupados pelo
// projeto, para a equipe do cliente aprender sozinha. Os estados pelo endereço: ?cliente= e ?estado=vazio.

export function PortalTreinamentos() {
  const [busca] = useSearchParams();
  const { cliente: c } = usePortal();
  const { projetos, treinamentos } = useCarteira();
  const comMaterial = busca.get('estado') === 'vazio' ? [] : projetos.filter((x) => x.cliente === c.id && treinamentos(x.id).length);
  useEffect(() => { document.title = `Treinamentos · ${c.empresa} · HeptaCore`; }, [c.empresa]);

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Treinamentos</h1>
          <p className="pagina__texto">Os vídeos e os manuais de cada sistema que a HeptaCore fez para a {c.empresa}. Assista quando precisar e mande para quem vai usar.</p>
        </div>
      </div>
      {comMaterial.length === 0 ? (
        <div className="painel tabela__vazio">
          <Icone nome="capelo" />
          <strong>Nenhum material ainda</strong>
          <p>Os vídeos e os manuais do seu sistema aparecem aqui quando a etapa de Treinamento começar.</p>
        </div>
      ) : (
        comMaterial.map((x) => (
          <section key={x.id} className="painel portal__grupo" aria-labelledby={'treino-' + x.id}>
            <div className="painel__topo"><h2 className="painel__titulo" id={'treino-' + x.id}>{x.nome}</h2></div>
            <ListaDeMateriais materiais={treinamentos(x.id)} />
          </section>
        ))
      )}
    </main>
  );
}
