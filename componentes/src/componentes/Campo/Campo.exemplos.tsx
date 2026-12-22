import type { Exemplo } from '../../manual/tipos';
import { Campo, CampoEscolha, CampoLongo } from './Campo';

const ORIGENS = [
  { valor: '', texto: 'Todas as origens' },
  { valor: 'site', texto: 'Site' },
  { valor: 'indicacao', texto: 'Indicação' },
  { valor: 'rede', texto: 'Rede de contatos' },
];

export const exemplos: Exemplo[] = [
  {
    titulo: 'A busca e o filtro de uma lista',
    descricao: 'Sozinhos, com o aria-label, na barra de filtros.',
    Exemplo: () => (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <Campo type="search" aria-label="Buscar leads" placeholder="Empresa, contato ou cidade" tamanho="p" style={{ width: '16rem' }} />
        <CampoEscolha aria-label="Origem" opcoes={ORIGENS} tamanho="p" />
      </div>
    ),
    codigo: `<Campo type="search" aria-label="Buscar leads" placeholder="Empresa, contato ou cidade" tamanho="p" />
<CampoEscolha aria-label="Origem" opcoes={origens} tamanho="p" />`,
  },
  {
    titulo: 'Os estados',
    Exemplo: () => (
      <div style={{ display: 'grid', gap: '0.75rem', width: '22.5rem', maxWidth: '100%' }}>
        <Campo aria-label="Normal" placeholder="nome@empresa.com.br" />
        <Campo aria-label="Com erro" defaultValue="nome@empresa" aria-invalid />
        <Campo aria-label="Desabilitado" defaultValue="Desabilitado" disabled />
        <CampoLongo aria-label="Nota de passagem" placeholder="O que o closer precisa saber antes da conversa" />
      </div>
    ),
    codigo: `<Campo aria-label="E-mail" aria-invalid />
<CampoLongo aria-label="Nota de passagem" />`,
  },
];
