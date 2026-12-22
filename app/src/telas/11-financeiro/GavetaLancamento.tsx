import { useEffect, useState, type FormEvent } from 'react';
import { Botao, BotaoIcone, CampoRotulado, Selo } from '@heptacore/componentes';
import { Dialogo } from '../../casca/Dialogo';
import { Dados } from '../../carteira/partes';
import { HOJE_ISO } from '../../carteira/regras';
import {
  CATEGORIAS, brl, comSinal, conferirLancamento, dataCurtaIso, mascaraDeReais, situacao, textoDoValor,
  type Lancamento, type Tipo,
} from '../../financeiro/regras';

// Fluxo 11 · Financeiro, 11.2 e 11.3.2 (2-especificacao/flows/11-financeiro.md): a gaveta do lançamento, à direita, como a
// do novo lead. Lança uma entrada ou uma saída nova, corrige uma que existe, ou só mostra a parcela de um contrato, que
// é editada nos Contratos (RN-11.06). Fechar sem lançar descarta o que foi digitado (11.2.4).

export type Rascunho = { tipo: Tipo; valor: string; descricao: string; categoria: string; data: string; pago: boolean; cliente: string; repete: boolean };
const VAZIO: Rascunho = { tipo: 'saida', valor: '', descricao: '', categoria: '', data: HOJE_ISO, pago: true, cliente: '', repete: false };

type Props = {
  aberta: boolean;
  /** O lançamento aberto para corrigir; sem ele, é um lançamento novo. */
  lancamento?: Lancamento;
  /** Os clientes da carteira, para a entrada. */
  clientes: string[];
  /** Abre já com os erros, como depois de "Lançar" vazio (?verificar=1). */
  verificar?: boolean;
  aoFechar: () => void;
  aoSalvar: (r: Rascunho) => void;
  aoVerContrato: (id: string) => void;
};

const doLancamento = (l: Lancamento): Rascunho => ({
  tipo: l.tipo, valor: textoDoValor(l.valor), descricao: l.descricao, categoria: l.categoria, data: l.data, pago: l.pago, cliente: l.cliente ?? '', repete: !!l.serie,
});

export function GavetaLancamento({ aberta, lancamento, clientes, verificar, aoFechar, aoSalvar, aoVerContrato }: Props) {
  const [r, setR] = useState<Rascunho>(VAZIO);
  const [erros, setErros] = useState<ReturnType<typeof conferirLancamento>>({});

  // a cada abertura, o rascunho começa do lançamento aberto ou vazio (11.2.4: fechar descarta)
  useEffect(() => {
    if (!aberta) return;
    setR(lancamento ? doLancamento(lancamento) : VAZIO);
    setErros(verificar && !lancamento ? conferirLancamento(VAZIO) : {});
  }, [aberta, lancamento?.id]);

  const campo = <K extends keyof Rascunho>(k: K, v: Rascunho[K]) => {
    setR((x) => ({ ...x, [k]: v }));
    if (k in erros) setErros((e) => ({ ...e, [k]: undefined }));
  };
  const mudarTipo = (tipo: Tipo) => setR((x) => ({ ...x, tipo, categoria: CATEGORIAS[tipo].includes(x.categoria) ? x.categoria : '', cliente: tipo === 'entrada' ? x.cliente : '' }));

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const achados = conferirLancamento(r);
    setErros(achados);
    const primeiro = (['valor', 'descricao', 'categoria', 'data'] as const).find((k) => achados[k]);
    if (primeiro) {
      // a Selecao da categoria recebe o foco pelo botão dela
      setTimeout(() => document.getElementById('lancamento-' + primeiro)?.focus());
      return;
    }
    aoSalvar({ ...r, descricao: r.descricao.trim() });
  };

  const titulo = lancamento ? (lancamento.tipo === 'entrada' ? 'Entrada' : 'Saída') : 'Novo lançamento';

  // a parcela de um contrato: só para ver, com o link para o contrato (RN-11.06, CA-11.08)
  if (lancamento?.contrato) {
    const s = situacao(lancamento);
    return (
      <Dialogo aberto={aberta} aoFechar={aoFechar} className="gaveta" rotuloId="lancamento-titulo">
        <div className="gaveta__topo">
          <div>
            <Selo tom={s.tom}>{s.nome}</Selo>
            <h2 className="gaveta__titulo" id="lancamento-titulo" tabIndex={-1} data-foco-inicial="">{lancamento.descricao}</h2>
            <p className="gaveta__subtitulo">Vem do contrato: a parcela muda quando o pagamento é registrado nos Contratos.</p>
          </div>
          <BotaoIcone icone="fechar" rotulo="Fechar o lançamento" onClick={aoFechar} />
        </div>
        <div className="gaveta__acoes">
          <Botao tamanho="p" onClick={() => aoVerContrato(lancamento.contrato!.id)}>Ver o contrato</Botao>
        </div>
        <div className="gaveta__corpo">
          <section className="gaveta__bloco" aria-labelledby="lancamento-dados">
            <h3 className="gaveta__rotulo" id="lancamento-dados">Dados</h3>
            <Dados pares={[
              ['Valor', comSinal(lancamento)],
              ['Categoria', lancamento.categoria],
              ['Cliente', lancamento.cliente ?? '—'],
              [lancamento.pago ? 'Pago em' : 'Vence em', dataCurtaIso(lancamento.data) + '/' + lancamento.data.slice(0, 4)],
              ['Contrato', 'Nº ' + lancamento.contrato.numero],
            ]} />
          </section>
        </div>
      </Dialogo>
    );
  }

  return (
    <Dialogo aberto={aberta} aoFechar={aoFechar} className="gaveta" rotuloId="lancamento-titulo">
      <form className="gaveta__form" noValidate onSubmit={enviar}>
        <div className="gaveta__topo">
          <div>
            <h2 className="gaveta__titulo gaveta__titulo--sem-selo" id="lancamento-titulo">{titulo}</h2>
            <p className="gaveta__subtitulo">{lancamento ? `${lancamento.descricao} · ${brl(lancamento.valor)}` : 'O que entrou ou saiu do caixa da HeptaCore. As parcelas dos contratos entram sozinhas.'}</p>
          </div>
          <BotaoIcone icone="fechar" rotulo="Fechar o lançamento" onClick={aoFechar} />
        </div>
        <div className="gaveta__corpo">
          <div className="lancamento__campos">
            <fieldset className="campo-rotulado opcoes lancamento__tipo">
              <legend className="campo-rotulado__rotulo">Tipo</legend>
              {([['saida', 'Saída'], ['entrada', 'Entrada']] as const).map(([valor, nome]) => (
                <label className="opcao" key={valor}>
                  <input type="radio" name="tipo" value={valor} checked={r.tipo === valor} onChange={() => mudarTipo(valor)} />
                  <span>{nome}</span>
                </label>
              ))}
            </fieldset>
            <div className="janela__dupla">
              <CampoRotulado rotulo="Valor" id="lancamento-valor" name="valor" inputMode="numeric" autoComplete="off" placeholder="0,00" data-foco-inicial="" erro={erros.valor} value={r.valor} onChange={(e) => campo('valor', mascaraDeReais(e.target.value))} />
              <CampoRotulado rotulo="Data" id="lancamento-data" name="data" type="date" erro={erros.data} value={r.data}
                onChange={(e) => { campo('data', e.target.value); if (e.target.value > HOJE_ISO) campo('pago', false); }} />
            </div>
            <CampoRotulado rotulo="Descrição" id="lancamento-descricao" name="descricao" maxLength={80} placeholder={r.tipo === 'saida' ? 'Hospedagem dos sistemas' : 'Site do Studio Lima'}
              erro={erros.descricao} value={r.descricao} onChange={(e) => campo('descricao', e.target.value)} />
            <CampoRotulado tipo="selecao" rotulo="Categoria" id="lancamento-categoria" name="categoria" valor={r.categoria} erro={erros.categoria}
              aoMudar={(v) => campo('categoria', v)} opcoes={CATEGORIAS[r.tipo].map((c) => ({ valor: c, texto: c }))} />
            {r.tipo === 'entrada' && (
              <CampoRotulado tipo="selecao" rotulo="Cliente" id="lancamento-cliente" name="cliente" valor={r.cliente} ajuda="Opcional."
                aoMudar={(v) => campo('cliente', v)} opcoes={clientes.map((c) => ({ valor: c, texto: c }))} />
            )}
            <div className="lancamento__marcas">
              <label className="opcao">
                <input type="checkbox" name="pago" checked={r.pago} onChange={(e) => campo('pago', e.target.checked)} />
                <span>{r.tipo === 'saida' ? 'Já foi pago' : 'Já entrou'}</span>
                <span className="opcao__detalhe">Sem marcar, fica previsto</span>
              </label>
              <label className="opcao">
                <input type="checkbox" name="repete" checked={r.repete} onChange={(e) => campo('repete', e.target.checked)} />
                <span>Repetir todo mês</span>
                <span className="opcao__detalhe">Como uma assinatura</span>
              </label>
            </div>
          </div>
        </div>
        <div className="gaveta__rodape">
          <Botao tamanho="p" onClick={aoFechar}>Cancelar</Botao>
          <Botao variante="principal" tamanho="p" type="submit">{lancamento ? 'Salvar' : 'Lançar'}</Botao>
        </div>
      </form>
    </Dialogo>
  );
}

