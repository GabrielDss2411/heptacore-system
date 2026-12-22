import { useState } from 'react';
import type { Exemplo } from '../../manual/tipos';
import { GraficoBarras } from './GraficoBarras';

const reais = (v: number) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mil = (v: number) => (v ? 'R$ ' + (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : 'R$ 0');
const MESES = [
  ['Jul', 'Julho de 2026', 5000, 1840.9],
  ['Ago', 'Agosto de 2026', 0, 1265.9],
  ['Set', 'Setembro de 2026', 3800, 1715.9],
  ['Out', 'Outubro de 2026', 17040, 4130.9],
  ['Nov', 'Novembro de 2026', 9760, 5402.3],
  ['Dez', 'Dezembro de 2026', 7280, 1365.9],
] as const;
const grupos = MESES.map(([rotulo, nome, e, s]) => ({ rotulo, nome, valores: [e, s], extra: { rotulo: 'Resultado', valor: (e - s < 0 ? '−' : '') + reais(Math.abs(e - s)), alerta: e - s < 0 } }));

function EntradasESaidas() {
  const [mes, setMes] = useState(5);
  return (
    <GraficoBarras titulo="Entradas e saídas dos últimos 6 meses" series={[{ nome: 'Entradas', tom: 'destaque' }, { nome: 'Saídas', tom: 'neutro' }]}
      grupos={grupos} formatar={reais} formatarEixo={mil} escolhido={mes} aoEscolher={setMes} />
  );
}

export const exemplos: Exemplo[] = [
  {
    titulo: 'As entradas e as saídas do financeiro',
    descricao: 'Os últimos 6 meses, com o mês aberto marcado. Passe o mouse ou o foco num mês para ver o resumo; o clique escolhe o mês.',
    Exemplo: EntradasESaidas,
    codigo: `<GraficoBarras
  titulo="Entradas e saídas dos últimos 6 meses"
  series={[{ nome: 'Entradas', tom: 'destaque' }, { nome: 'Saídas', tom: 'neutro' }]}
  grupos={meses} formatar={reais} formatarEixo={mil}
  escolhido={mes} aoEscolher={setMes} />`,
  },
  {
    titulo: 'Só para ler, sem escolher',
    descricao: 'Sem o aoEscolher, os períodos recebem o foco e mostram o resumo, sem virar botão.',
    Exemplo: () => (
      <GraficoBarras titulo="Entradas e saídas do trimestre" series={[{ nome: 'Entradas', tom: 'destaque' }, { nome: 'Saídas', tom: 'neutro' }]}
        grupos={grupos.slice(3)} formatar={reais} formatarEixo={mil} altura={160} />
    ),
    codigo: `<GraficoBarras titulo="Entradas e saídas do trimestre" series={series} grupos={trimestre} altura={160} />`,
  },
];
