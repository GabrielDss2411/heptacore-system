// Os critérios de aceite do Selo.md, um teste por critério, com o mesmo número.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { Selo, type TomDoSelo } from './Selo';

const TONS: TomDoSelo[] = ['inicio', 'meio', 'fim', 'ganho', 'alerta', 'atencao'];

describe('Selo', () => {
  it('CA-SELO.01 · sem tom, é neutro', () => {
    render(<Selo>Perdido</Selo>);
    expect(screen.getByText('Perdido').className).toBe('selo');
  });

  it('CA-SELO.02 · com um tom, ganha a classe do tom', () => {
    render(<div>{TONS.map((t) => <Selo key={t} tom={t}>{t}</Selo>)}</div>);
    TONS.forEach((t) => expect(screen.getByText(t)).toHaveClass(t));
  });

  it('CA-SELO.03 · lê só o texto e não é clicável', () => {
    render(<Selo tom="alerta">Sem resposta</Selo>);
    expect(screen.getByText('Sem resposta').tagName).toBe('SPAN');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('CA-SELO.04 · sem problemas de acessibilidade', async () => {
    const { container } = render(<div>{TONS.map((t) => <Selo key={t} tom={t}>{t}</Selo>)}</div>);
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
