import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';

// Os critérios de aceite do fluxo 5 (2-especificacao/flows/05-diagnosticos.md). O CA-5.07 (a largura de 390) é conferido na tela.

const item = (empresa: string) => screen.getByRole('link', { name: empresa }).closest('li')!;

describe('Fluxo 5 · Diagnósticos', () => {
  it('CA-5.01 · os próximos aparecem por dia, do mais perto para o mais longe, com o horário, o closer e a nota', () => {
    abrir('/diagnosticos');
    const dias = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(dias[0]).toMatch(/^Seg, 07\/12/);
    expect(dias[dias.length - 1]).toMatch(/^Qui, 10\/12/);
    expect(item('Pousada Mar Azul')).toHaveTextContent('9h00');
    expect(item('Pousada Mar Azul')).toHaveTextContent('com o Gabriel');
    expect(item('Pousada Mar Azul')).toHaveTextContent('Nota de passagem pronta');
  });

  it('CA-5.02 · "Feito" leva o lead para os feitos, com a proposta em uma semana, e o funil acompanha', async () => {
    const roteador = abrir('/diagnosticos');
    await userEvent.click(within(item('Studio Pilates Equilíbrio')).getByRole('button', { name: 'Feito' }));
    await userEvent.click(screen.getByRole('tab', { name: /Feitos/ }));
    expect(item('Studio Pilates Equilíbrio')).toHaveTextContent('Proposta até 12/12');
    await act(() => roteador.navigate('/funil'));
    expect(within(await screen.findByRole('region', { name: 'Diagnóstico feito' })).getByRole('button', { name: 'Studio Pilates Equilíbrio' })).toBeInTheDocument();
  });

  it('CA-5.03 a CA-5.06 · a falta, o remarcar com a conferência e a segunda falta, que manda para a nutrição', async () => {
    abrir('/diagnosticos');
    const faltas = () => screen.getByRole('tab', { name: /Faltas/ });
    expect(faltas()).toHaveTextContent('2');
    await userEvent.click(within(item('Distribuidora Bom Grão')).getByRole('button', { name: 'Faltou' }));
    expect(faltas()).toHaveTextContent('3');
    await userEvent.click(faltas());
    await userEvent.click(within(item('Distribuidora Bom Grão')).getByRole('button', { name: 'Remarcar' }));
    const janela = screen.getByRole('dialog', { name: 'Remarcar o diagnóstico' });
    await userEvent.click(within(janela).getByRole('button', { name: 'Remarcar' }));
    expect(within(janela).getByLabelText('Dia')).toHaveAccessibleDescription('Escolha o dia novo.');
    expect(within(janela).getByLabelText('Horário')).toHaveAccessibleDescription('Escolha o horário.');
    fireEvent.change(within(janela).getByLabelText('Dia'), { target: { value: '2026-12-09' } });
    fireEvent.change(within(janela).getByLabelText('Horário'), { target: { value: '11:00' } });
    await userEvent.click(within(janela).getByRole('button', { name: 'Remarcar' }));
    await userEvent.click(screen.getByRole('tab', { name: /Próximos/ }));
    const remarcado = item('Distribuidora Bom Grão');
    expect(remarcado.closest('section')).toHaveTextContent(/^Qua, 09\/12/);
    expect(remarcado).toHaveTextContent('Segunda tentativa');
    await userEvent.click(within(remarcado).getByRole('button', { name: 'Faltou' }));
    await userEvent.click(faltas());
    expect(item('Distribuidora Bom Grão')).toHaveTextContent('Duas faltas · na nutrição');
  });
});
