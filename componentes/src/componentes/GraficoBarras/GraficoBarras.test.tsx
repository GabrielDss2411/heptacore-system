// Os critérios de aceite do GraficoBarras.md, um teste por critério, com o mesmo número.
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { GraficoBarras, tetoDoEixo, type GrupoDoGrafico } from './GraficoBarras';

const series = [{ nome: 'Entradas', tom: 'destaque' as const }, { nome: 'Saídas', tom: 'neutro' as const }];
const grupos: GrupoDoGrafico[] = [
  { rotulo: 'Out', nome: 'Outubro de 2026', valores: [17040, 4130], extra: { rotulo: 'Resultado', valor: '12.910' } },
  { rotulo: 'Nov', nome: 'Novembro de 2026', valores: [9760, 5402] },
  { rotulo: 'Dez', nome: 'Dezembro de 2026', valores: [7280, 1365] },
];

describe('GraficoBarras', () => {
  it('CA-GRAFICOBARRAS.01 · cada período tem as barras das séries, na altura proporcional ao teto', () => {
    const { container } = render(<GraficoBarras titulo="Entradas e saídas" series={series} grupos={grupos} />);
    const barras = container.querySelectorAll<HTMLElement>('.barra');
    expect(barras).toHaveLength(6);
    expect(barras[0].style.height).toBe('85.2%');
    expect(barras[1].style.height).toBe('20.65%');
  });

  it('CA-GRAFICOBARRAS.02 · o teto do eixo é um número redondo acima do maior valor', () => {
    expect(tetoDoEixo(17040)).toBe(20000);
    expect(tetoDoEixo(9760)).toBe(10000);
    expect(tetoDoEixo(2300)).toBe(2500);
    expect(tetoDoEixo(0)).toBe(1);
    render(<GraficoBarras titulo="Entradas e saídas" series={series} grupos={grupos} />);
    expect(screen.getByText('20.000')).toBeInTheDocument();
    expect(screen.getByText('10.000')).toBeInTheDocument();
  });

  it('CA-GRAFICOBARRAS.03 · no foco, o resumo mostra o período, as séries e o extra', async () => {
    render(<GraficoBarras titulo="Entradas e saídas" series={series} grupos={grupos} />);
    await userEvent.tab();
    expect(screen.getByText('Outubro de 2026')).toBeInTheDocument();
    expect(screen.getByText('17.040')).toBeInTheDocument();
    expect(screen.getByText('Resultado')).toBeInTheDocument();
    fireEvent.blur(document.activeElement!);
    expect(screen.queryByText('Outubro de 2026')).toBeNull();
  });

  it('CA-GRAFICOBARRAS.04 · com aoEscolher, o clique escolhe o período, e o escolhido tem o aria-current', async () => {
    const aoEscolher = vi.fn();
    render(<GraficoBarras titulo="Entradas e saídas" series={series} grupos={grupos} escolhido={2} aoEscolher={aoEscolher} />);
    await userEvent.click(screen.getByRole('button', { name: /^Novembro de 2026/ }));
    expect(aoEscolher).toHaveBeenCalledWith(1);
    expect(screen.getByRole('button', { name: /^Dezembro de 2026/ })).toHaveAttribute('aria-current', 'true');
  });

  it('CA-GRAFICOBARRAS.05 · sem aoEscolher, nenhum período é botão, e cada um tem o nome inteiro', () => {
    render(<GraficoBarras titulo="Entradas e saídas" series={series} grupos={grupos} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('img', { name: 'Outubro de 2026, Entradas 17.040, Saídas 4.130, Resultado 12.910' })).toBeInTheDocument();
  });

  it('CA-GRAFICOBARRAS.06 · sem problemas de acessibilidade', async () => {
    const { container } = render(<GraficoBarras titulo="Entradas e saídas" series={series} grupos={grupos} escolhido={0} aoEscolher={() => {}} />);
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
