// Os critérios de aceite do CampoRotulado.md, um teste por critério, com o mesmo número.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { CampoRotulado } from './CampoRotulado';

describe('CampoRotulado', () => {
  it('CA-CAMPOROTULADO.01 · o clique no rótulo leva ao campo', async () => {
    render(<CampoRotulado rotulo="E-mail" type="email" />);
    await userEvent.click(screen.getByText('E-mail'));
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveFocus();
  });

  it('CA-CAMPOROTULADO.02 · a ajuda é lida junto com o campo', () => {
    render(<CampoRotulado rotulo="Senha nova" ajuda="Pelo menos 8 caracteres." />);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Pelo menos 8 caracteres.');
  });

  it('CA-CAMPOROTULADO.03 · o erro toma o lugar da ajuda e invalida o campo', () => {
    render(<CampoRotulado rotulo="E-mail" ajuda="O seu e-mail da empresa." erro="Digite o seu e-mail." />);
    const campo = screen.getByRole('textbox');
    expect(campo).toBeInvalid();
    expect(campo).toHaveAccessibleDescription('Digite o seu e-mail.');
    expect(screen.queryByText('O seu e-mail da empresa.')).toBeNull();
  });

  it('CA-CAMPOROTULADO.04 · com erro, o valor continua', () => {
    render(<CampoRotulado rotulo="E-mail" defaultValue="nome@empresa" erro="Confira o e-mail." />);
    expect(screen.getByRole('textbox')).toHaveValue('nome@empresa');
  });

  it('CA-CAMPOROTULADO.05 · o olho mostra a senha', async () => {
    const { container } = render(<CampoRotulado rotulo="Senha" type="password" defaultValue="hepta2026" />);
    const campo = container.querySelector('input')!;
    expect(campo).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar a senha' }));
    expect(campo).toHaveAttribute('type', 'text');
    expect(campo).toHaveValue('hepta2026');
    expect(screen.getByRole('button', { name: 'Esconder a senha' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('CA-CAMPOROTULADO.06 · a ação fica na linha do rótulo', () => {
    render(<CampoRotulado rotulo="Senha" type="password" acao={<a href="/senha">Esqueci a senha</a>} />);
    const rotulo = screen.getByText('Senha', { selector: 'label' });
    expect(rotulo.parentElement).toContainElement(screen.getByRole('link', { name: 'Esqueci a senha' }));
  });

  it('CA-CAMPOROTULADO.07 · o texto longo e a escolha ganham o rótulo e o erro', () => {
    render(
      <div>
        <CampoRotulado tipo="longo" rotulo="Nota" erro="Escreva a nota." />
        <CampoRotulado tipo="escolha" rotulo="Etapa" opcoes={[{ valor: 'a', texto: 'Lead frio' }]} ajuda="Muda o funil." />
      </div>,
    );
    expect(screen.getByRole('textbox', { name: 'Nota' })).toHaveAccessibleDescription('Escreva a nota.');
    expect(screen.getByRole('combobox', { name: 'Etapa' })).toHaveAccessibleDescription('Muda o funil.');
  });

  it('CA-CAMPOROTULADO.08 · sem problemas de acessibilidade', async () => {
    const { container } = render(
      <form>
        <CampoRotulado rotulo="E-mail" type="email" ajuda="O seu e-mail da empresa." />
        <CampoRotulado rotulo="Senha" type="password" erro="Digite a sua senha." />
        <CampoRotulado tipo="longo" rotulo="Nota" />
        <CampoRotulado tipo="escolha" rotulo="Etapa" opcoes={[{ valor: 'a', texto: 'Lead frio' }]} />
      </form>,
    );
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
