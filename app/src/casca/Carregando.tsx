import { Aviso, Botao } from '@heptacore/componentes';

/** Enquanto os dados chegam do servidor, ou quando não chegaram: o aviso com "Tentar de novo". */
export function Carregando({ falhou, aoTentar, oque }: { falhou: boolean; aoTentar: () => void; oque: string }) {
  return (
    <main className="pagina">
      {falhou ? (
        <Aviso tipo="erro" icone="sem-conexao" titulo={`Não deu para carregar ${oque}`}>
          Confira a sua internet e tente de novo.
          <div>
            <Botao tamanho="p" onClick={aoTentar}>Tentar de novo</Botao>
          </div>
        </Aviso>
      ) : (
        <p className="pagina__texto" role="status">Carregando {oque}…</p>
      )}
    </main>
  );
}
