import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Botao } from '@heptacore/componentes';
import { useCarteira } from '../../carteira/ProvedorDaCarteira';
import { Bloco, Ficha, focarQuemAbriu } from '../../carteira/Ficha';
import { ListaDeProjetos } from '../../carteira/ListaDeProjetos';
import { Dados, Historico, Marcos } from '../../carteira/partes';
import { ETAPAS_HEPTA, comDia, dois, situacaoDoProjeto } from '../../carteira/regras';
import { dataCurta, dataDe } from '../../leads/regras';

// Operações › Projetos (fluxo 12, 13.3, e as regras do fluxo 8): os projetos internos da HeptaCore, o que ela constrói para
// ela mesma, nas seis etapas do Método Hepta. Desde 17/12/2026, os projetos dos clientes ficam dentro de cada cliente
// (fluxo 13). O clique abre a ficha. Os estados pelo endereço: ?aba=noar|todos, ?tipo=, ?resp=, ?ficha=id, ?avancar=id e ?estado=vazio.

export function Projetos() {
  const [busca] = useSearchParams();
  const { internos: todos, avancarProjeto } = useCarteira();
  const projetos = busca.get('estado') === 'vazio' ? [] : todos;
  const [aberta, setAberta] = useState<string | null>(null);
  const feito = useRef(false);

  useEffect(() => {
    document.title = 'Projetos · Operações · HeptaCore';
    if (feito.current) return;
    feito.current = true;
    const avancar = busca.get('avancar');
    if (avancar && todos.some((x) => x.id === avancar)) avancarProjeto(avancar, true);
    const ficha = busca.get('ficha');
    if (ficha && todos.some((x) => x.id === ficha)) setAberta(ficha);
  }, []);

  const x = aberta ? projetos.find((p) => p.id === aberta) : undefined;
  const fechar = () => { const id = aberta; setAberta(null); focarQuemAbriu(id); };

  return (
    <main className="pagina">
      <div className="pagina__cabecalho">
        <div>
          <h1 className="pagina__titulo">Projetos</h1>
          <p className="pagina__texto">Os projetos internos: o que a HeptaCore constrói para ela mesma, nas seis etapas do Método Hepta. Os projetos dos clientes ficam na página de cada cliente.</p>
        </div>
      </div>
      {/* 12.3.1 · os números e a lista dos internos, sem a coluna do cliente */}
      <ListaDeProjetos
        projetos={projetos}
        link={(p) => ({ href: '#', 'data-abrir-ficha': p.id, onClick: (e) => { e.preventDefault(); setAberta(p.id); } })}
        vazio={{ titulo: 'Nenhum projeto interno ainda', texto: 'O site, o sistema e o material de vendas da HeptaCore aparecem aqui, com a etapa e o prazo.' }}
        tituloNumeros="Os números dos projetos internos"
      />

      {/* 12.3.2 · a ficha do projeto interno */}
      {x && (() => {
        const s = situacaoDoProjeto(x);
        const aviso = s.atrasado ? `O prazo era ${comDia(dataDe(x.prazo)).toLowerCase()}. Combine a data nova e anote o motivo no histórico.` : '';
        return (
          <Ficha aberta aoFechar={fechar} rotuloFechar="Fechar o projeto" selo={s} titulo={x.nome} subtitulo={`Interno · ${x.tipo}`}
            acoes={x.fase < 5 && <Botao variante="principal" tamanho="p" iconeDepois="seta" onClick={() => avancarProjeto(x.id)}>Avançar para {ETAPAS_HEPTA[x.fase + 1][0]}</Botao>}
          >
            {aviso && <p className="aviso gaveta__aviso">{aviso}</p>}
            <Bloco id="etapas" rotulo="As seis etapas do Método Hepta">
              <Marcos atual=" · agora" itens={ETAPAS_HEPTA.map(([nome, texto], i) => ({ estado: i < x.fase ? 'feito' : i === x.fase ? 'atual' : 'depois', quando: `${dois(i + 1)} · ${nome}`, texto }))} />
            </Bloco>
            <Bloco id="dados" rotulo="Dados">
              <Dados pares={[
                ['Tipo', x.tipo],
                ['Responsável', x.resp.nome],
                ['Começou', dataCurta(dataDe(x.comecou))],
                [x.fase >= 5 ? 'No ar desde' : 'Prazo da entrega', x.fase >= 5 ? dataCurta(dataDe(x.noAr!)) : comDia(dataDe(x.prazo))],
              ]} />
            </Bloco>
            <Bloco id="historico" rotulo="Histórico"><Historico itens={x.historico} /></Bloco>
          </Ficha>
        );
      })()}
    </main>
  );
}
