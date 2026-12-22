import { useState } from 'react';
import type { Exemplo } from '../../manual/tipos';
import { CampoRotulado } from '../CampoRotulado/CampoRotulado';
import { Selecao } from './Selecao';

const ORIGENS = ['Google', 'ChatGPT', 'Instagram', 'LinkedIn', 'Indicação', 'Rede de contatos', 'BDR'].map((o) => ({ valor: o, texto: o }));
const MOTIVOS = [
  { valor: 'Preço', texto: 'Preço', detalhe: 'Achou caro ou não tem a verba agora' },
  { valor: 'Momento', texto: 'Momento', detalhe: 'Não é a hora, ou faltou ao diagnóstico' },
  { valor: 'Concorrente', texto: 'Concorrente', detalhe: 'Fechou com outra empresa' },
  { valor: 'Sem resposta', texto: 'Sem resposta', detalhe: 'Parou de responder' },
];

function NoFormulario() {
  const [origem, setOrigem] = useState('');
  return (
    <div style={{ width: '22.5rem', maxWidth: '100%' }}>
      <CampoRotulado tipo="selecao" rotulo="Origem" opcoes={ORIGENS} valor={origem} aoMudar={setOrigem} ajuda="De onde o lead veio." />
    </div>
  );
}

function ComErro() {
  const [dono, setDono] = useState('');
  return (
    <div style={{ width: '22.5rem', maxWidth: '100%' }}>
      <CampoRotulado tipo="selecao" rotulo="Dono" valor={dono} aoMudar={setDono} erro={dono ? undefined : 'Escolha quem cuida do lead.'}
        opcoes={[{ valor: 'Victor', texto: 'Victor', icone: 'pessoas' }, { valor: 'Gabriel', texto: 'Gabriel', icone: 'pessoas' }]} />
    </div>
  );
}

export const exemplos: Exemplo[] = [
  {
    titulo: 'No formulário',
    descricao: 'Pelo CampoRotulado com tipo="selecao": o rótulo, a ajuda e o erro ligados sozinhos.',
    Exemplo: NoFormulario,
    codigo: `<CampoRotulado tipo="selecao" rotulo="Origem" opcoes={origens} valor={origem} aoMudar={setOrigem} ajuda="De onde o lead veio." />`,
  },
  {
    titulo: 'Com o detalhe de cada opção',
    descricao: 'A linha de apoio aparece só na lista; no campo fica o texto.',
    Exemplo: () => (
      <div style={{ width: '22.5rem', maxWidth: '100%' }}>
        <Selecao aria-label="Motivo da perda" opcoes={MOTIVOS} valorInicial="Preço" />
      </div>
    ),
    codigo: `<Selecao aria-label="Motivo da perda" opcoes={[{ valor: 'Preço', texto: 'Preço', detalhe: 'Achou caro ou não tem a verba agora' }, …]} />`,
  },
  {
    titulo: 'Com o erro e o ícone',
    Exemplo: ComErro,
    codigo: `<CampoRotulado tipo="selecao" rotulo="Dono" erro="Escolha quem cuida do lead." opcoes={[{ valor: 'Victor', texto: 'Victor', icone: 'pessoas' }, …]} />`,
  },
  {
    titulo: 'Pequena, nos filtros',
    descricao: 'tamanho="p", com o aria-label, na barra de filtros de uma lista.',
    Exemplo: () => (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <Selecao aria-label="Origem" tamanho="p" marcador="Todas as origens" opcoes={ORIGENS} />
        <Selecao aria-label="Dono" tamanho="p" marcador="Todos os donos" opcoes={[{ valor: 'Victor', texto: 'Victor' }, { valor: 'Gabriel', texto: 'Gabriel' }]} />
        <Selecao aria-label="Desativada" tamanho="p" desativado opcoes={ORIGENS} valorInicial="Google" />
      </div>
    ),
    codigo: `<Selecao aria-label="Origem" tamanho="p" marcador="Todas as origens" opcoes={origens} />`,
  },
];
