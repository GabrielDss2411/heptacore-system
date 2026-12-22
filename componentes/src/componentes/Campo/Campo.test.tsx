// Os critérios de aceite do Campo.md, um teste por critério, com o mesmo número.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { Campo, CampoEscolha, CampoLongo } from './Campo';

const OPCOES = [
  { valor: 'site', texto: 'Site' },
  { valor: 'indicacao', texto: 'Indicação' },
];

describe('Campo', () => {
  it('CA-CAMPO.01 · recebe o texto, e o nome é o rótulo', async () => {
    render(<Campo aria-label="Buscar leads" />);
    const campo = screen.getByRole('textbox', { name: 'Buscar leads' });
    await userEvent.type(campo, 'prisma');
    expect(campo).toHaveValue('prisma');
  });

  it('CA-CAMPO.02 · com aria-invalid, fica inválido', () => {
    render(<Campo aria-label="E-mail" aria-invalid />);
    expect(screen.getByRole('textbox')).toBeInvalid();
  });

  it('CA-CAMPO.03 · a escolha muda o valor', async () => {
    render(<CampoEscolha aria-label="Origem" opcoes={OPCOES} />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Origem' }), 'indicacao');
    expect(screen.getByRole('combobox')).toHaveValue('indicacao');
  });

  it('CA-CAMPO.04 · o texto longo guarda várias linhas', async () => {
    render(<CampoLongo aria-label="Nota" />);
    await userEvent.type(screen.getByRole('textbox'), 'Primeira linha{enter}Segunda linha');
    expect(screen.getByRole('textbox')).toHaveValue('Primeira linha\nSegunda linha');
  });

  it('CA-CAMPO.05 · sem problemas de acessibilidade', async () => {
    const { container } = render(
      <div>
        <Campo aria-label="Buscar" type="search" />
        <CampoEscolha aria-label="Origem" opcoes={OPCOES} tamanho="p" />
        <CampoLongo aria-label="Nota" />
      </div>,
    );
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
