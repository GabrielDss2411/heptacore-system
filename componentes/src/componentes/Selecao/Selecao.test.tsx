import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { CampoRotulado } from '../CampoRotulado/CampoRotulado';
import { Selecao, type SelecaoProps } from './Selecao';

// Os critérios de aceite da Selecao (Selecao.md).

const ORIGENS = [
  { valor: 'google', texto: 'Google' },
  { valor: 'indicacao', texto: 'Indicação', detalhe: 'Um cliente ou um parceiro indicou' },
  { valor: 'bdr', texto: 'BDR', desativada: true },
];

function Controlada(props: Partial<SelecaoProps>) {
  const [valor, setValor] = useState(props.valor ?? '');
  return (
    <>
      <Selecao aria-label="Origem" opcoes={ORIGENS} valor={valor} aoMudar={(v) => { setValor(v); props.aoMudar?.(v); }} />
      <button type="button" onClick={() => setValor('')}>Limpar</button>
    </>
  );
}

describe('Selecao', () => {
  it('CA-SELECAO.01 · sem escolha, mostra o marcador, e o nome do campo é o rótulo', () => {
    render(<CampoRotulado tipo="selecao" rotulo="Origem" opcoes={ORIGENS} />);
    const campo = screen.getByRole('combobox', { name: 'Origem' });
    expect(campo).toHaveTextContent('Escolha');
  });

  it('CA-SELECAO.02 · clicar e escolher fecha a lista, mostra a escolha e avisa o valor', async () => {
    const aoMudar = vi.fn();
    render(<Controlada aoMudar={aoMudar} />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Origem' }));
    await userEvent.click(screen.getByRole('option', { name: /Indicação/ }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Origem' })).toHaveTextContent('Indicação');
    expect(aoMudar).toHaveBeenCalledWith('indicacao');
  });

  it('CA-SELECAO.03 · aberta, a escolhida tem a marca, e o detalhe aparece embaixo do texto', async () => {
    render(<Controlada valor="indicacao" />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Origem' }));
    expect(screen.getByRole('option', { name: /Indicação/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Um cliente ou um parceiro indicou')).toBeInTheDocument();
  });

  it('CA-SELECAO.04 · só pelo teclado, a seta abre, anda, e o Enter escolhe, com o foco de volta no campo', async () => {
    render(<Controlada />);
    const campo = screen.getByRole('combobox', { name: 'Origem' });
    campo.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(campo).toHaveTextContent('Indicação');
    expect(campo).toHaveFocus();
  });

  it('CA-SELECAO.05 · o Esc fecha a lista sem mudar a escolha', async () => {
    render(<Controlada valor="google" />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Origem' }));
    await userEvent.keyboard('{ArrowDown}{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Origem' })).toHaveTextContent('Google');
  });

  it('CA-SELECAO.06 · a opção desativada não é escolhida', async () => {
    const aoMudar = vi.fn();
    render(<Controlada aoMudar={aoMudar} />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Origem' }));
    expect(screen.getByRole('option', { name: 'BDR' })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(screen.getByRole('option', { name: 'BDR' }));
    expect(aoMudar).not.toHaveBeenCalled();
  });

  it('CA-SELECAO.07 · o valor controlado trocado para vazio volta ao marcador', async () => {
    render(<Controlada valor="google" />);
    await userEvent.click(screen.getByRole('button', { name: 'Limpar' }));
    expect(screen.getByRole('combobox', { name: 'Origem' })).toHaveTextContent('Escolha');
  });

  it('CA-SELECAO.08 · no CampoRotulado, o erro marca o campo inválido e fica ligado a ele', () => {
    render(<CampoRotulado tipo="selecao" rotulo="Dono" opcoes={ORIGENS} erro="Escolha quem cuida do lead." />);
    const campo = screen.getByRole('combobox', { name: 'Dono' });
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(campo).toHaveAccessibleDescription('Escolha quem cuida do lead.');
  });

  it('CA-SELECAO.09 · fechada e aberta, sem problemas de acessibilidade', async () => {
    const { container } = render(<CampoRotulado tipo="selecao" rotulo="Origem" opcoes={ORIGENS} ajuda="De onde o lead veio." />);
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
    await userEvent.click(screen.getByRole('combobox', { name: 'Origem' }));
    expect(await semProblemasDeAcessibilidade(document.body)).toEqual([]);
  });
});
