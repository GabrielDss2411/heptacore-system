import type { Exemplo } from '../../manual/tipos';
import { BarraDeParte } from './BarraDeParte';

const lista = { display: 'grid', gap: '1.25rem', margin: 0, padding: 0, listStyle: 'none', maxWidth: '26rem' } as const;

export const exemplos: Exemplo[] = [
  {
    titulo: 'Para onde foi o dinheiro',
    descricao: 'As saídas do mês por categoria, da maior para a menor, numa lista.',
    Exemplo: () => (
      <ul style={lista}>
        <li><BarraDeParte rotulo="Impostos" detalhe="1 lançamento" valor="R$ 1.022,40" parte={42.1} /></li>
        <li><BarraDeParte rotulo="Marketing e anúncios" detalhe="2 lançamentos" valor="R$ 800,00" parte={32.9} /></li>
        <li><BarraDeParte rotulo="Estrutura" detalhe="1 lançamento" valor="R$ 450,00" parte={18.5} /></li>
        <li><BarraDeParte rotulo="Ferramentas e assinaturas" detalhe="3 lançamentos" valor="R$ 157,80" parte={6.5} /></li>
      </ul>
    ),
    codigo: `<ul>
  <li><BarraDeParte rotulo="Impostos" detalhe="1 lançamento" valor="R$ 1.022,40" parte={42.1} /></li>
  <li><BarraDeParte rotulo="Marketing e anúncios" valor="R$ 800,00" parte={32.9} /></li>
</ul>`,
  },
  {
    titulo: 'Neutro',
    descricao: 'Para uma parte que não é o destaque da tela.',
    Exemplo: () => <div style={{ maxWidth: '26rem' }}><BarraDeParte rotulo="Outras saídas" valor="R$ 12,00" parte={0.4} tom="neutro" /></div>,
    codigo: `<BarraDeParte rotulo="Outras saídas" valor="R$ 12,00" parte={0.4} tom="neutro" />`,
  },
];
