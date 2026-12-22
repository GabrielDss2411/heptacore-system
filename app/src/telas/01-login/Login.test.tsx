import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { abrir } from '../../../testes/abrir';
import { comLink, entrar, pedirLink, salvarSenha } from '../../../testes/servidor-falso';

// Os critérios de aceite do fluxo 1 (2-especificacao/flows/01-login.md), um teste por critério que cabe no navegador
// de teste. O CA-1.01 (sem rolar de 1280 × 720 ao celular) e o CA-1.12 (a ordem do teclado) são conferidos na tela.

describe('Fluxo 1 · Login', () => {
  it('CA-1.01 · ao abrir, o foco está no e-mail', () => {
    abrir('/entrar');
    expect(screen.getByLabelText('E-mail')).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Esqueci a senha' })).toBeVisible();
  });

  it('CA-1.02 · o e-mail sem @ mostra o erro ligado ao campo, e nada é enviado', async () => {
    const roteador = abrir('/entrar');
    await userEvent.type(screen.getByLabelText('E-mail'), 'victor');
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo123');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(screen.getByLabelText('E-mail')).toHaveAccessibleDescription(/precisa ter o @/);
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true');
    expect(roteador.state.location.pathname).toBe('/entrar');
  });

  it('CA-1.03 · e-mail ou senha incorretos: a mensagem, a senha apagada e o foco nela', async () => {
    const roteador = abrir('/entrar', null);
    await userEvent.type(screen.getByLabelText('E-mail'), 'victor@heptacore.com.br');
    await userEvent.type(screen.getByLabelText('Senha'), 'senhaerrada{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos');
    expect(screen.getByLabelText('E-mail')).toHaveValue('victor@heptacore.com.br');
    expect(screen.getByLabelText('Senha')).toHaveValue('');
    expect(screen.getByLabelText('Senha')).toHaveFocus();
    expect(roteador.state.location.pathname).toBe('/entrar');
  });

  it('1.1.2.3 · sem conexão, o aviso aparece e o que foi digitado continua', async () => {
    entrar.mockResolvedValueOnce({ erro: 'conexao' } as never);
    abrir('/entrar', null);
    await userEvent.type(screen.getByLabelText('E-mail'), 'victor@heptacore.com.br');
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo123{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não deu para conectar');
    expect(screen.getByLabelText('Senha')).toHaveValue('segredo123');
  });

  it('RN-1.10 · sem login, a página interna leva ao login e depois volta para ela', async () => {
    const roteador = abrir('/clientes?busca=alvo', null);
    expect(roteador.state.location.pathname).toBe('/entrar');
    await userEvent.type(screen.getByLabelText('E-mail'), 'victor@heptacore.com.br');
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo123{Enter}');
    await waitFor(() => expect(roteador.state.location.pathname + roteador.state.location.search).toBe('/clientes?busca=alvo'));
  });

  it('a saída leva ao login, e a tela de dentro não abre mais', async () => {
    const roteador = abrir('/');
    await userEvent.click(screen.getByRole('button', { name: 'Sair do sistema' }));
    expect(await screen.findByRole('heading', { name: 'Entrar no sistema' })).toBeInTheDocument();
    await act(() => roteador.navigate('/leads'));
    expect(roteador.state.location.pathname).toBe('/entrar');
  });

  it('CA-1.03 · o estado pelo endereço: a mesma mensagem e o foco na senha', () => {
    abrir('/entrar?erro=credenciais&email=victor@heptacore.com.br');
    expect(screen.getByRole('alert')).toHaveTextContent('E-mail ou senha incorretos');
    expect(screen.getByLabelText('Senha')).toHaveFocus();
    expect(screen.getByLabelText('Senha')).toHaveValue('');
  });

  it('CA-1.04 · o olho mostra a senha e muda o rótulo', async () => {
    abrir('/entrar');
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo123');
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar a senha' }));
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Esconder a senha' })).toBeInTheDocument();
  });

  it('CA-1.05 e CA-1.06 · o Enter envia, e o botão mostra "Entrando…" sem aceitar outro clique', async () => {
    const roteador = abrir('/entrar');
    await userEvent.type(screen.getByLabelText('E-mail'), 'victor@heptacore.com.br');
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo123{Enter}');
    expect(screen.getByRole('button', { name: 'Entrando…' })).toBeDisabled();
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/'));
  });

  it('CA-1.07 · qualquer e-mail no "Esqueci a senha" leva à mesma confirmação', async () => {
    const roteador = abrir('/senha/pedir?email=ninguem@exemplo.com.br');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar o link' }));
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/senha/enviada'));
    expect(await screen.findByRole('heading', { name: 'Confira o seu e-mail' })).toBeInTheDocument();
    expect(pedirLink).toHaveBeenCalledWith('ninguem@exemplo.com.br');
  });

  it('CA-1.08 · antes de 60 segundos, o "Enviar de novo" está sem clique, com o tempo que falta', () => {
    abrir('/senha/enviada?email=victor@heptacore.com.br');
    expect(screen.getByRole('button', { name: /Enviar de novo em 1:00|Enviar de novo em 0:5\d/ })).toBeDisabled();
  });

  it('CA-1.09 · o link vencido mostra "Pedir um link novo"', () => {
    abrir('/senha/nova?link=vencido');
    expect(screen.getByRole('heading', { name: 'Este link não vale mais' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pedir um link novo' })).toBeInTheDocument();
  });

  it('CA-1.10 · a senha com menos de 8 caracteres mostra o erro, e nada é enviado', async () => {
    comLink('victor@heptacore.com.br');
    const roteador = abrir('/senha/nova', null);
    await userEvent.type(await screen.findByLabelText('Senha nova'), 'curta');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar a senha' }));
    expect(screen.getByLabelText('Senha nova')).toHaveAccessibleDescription(/pelo menos 8 caracteres/);
    expect(roteador.state.location.pathname).toBe('/senha/nova');
    expect(salvarSenha).not.toHaveBeenCalled();
  });

  it('1.2.4 · a senha válida é salva e leva à confirmação', async () => {
    comLink('victor@heptacore.com.br');
    const roteador = abrir('/senha/nova', null);
    await userEvent.type(await screen.findByLabelText('Senha nova'), 'segredo456{Enter}');
    expect(await screen.findByRole('heading', { name: 'Senha criada' })).toBeInTheDocument();
    expect(salvarSenha).toHaveBeenCalledWith('segredo456');
    expect(roteador.state.location.search).toContain('victor');
  });

  it('CA-1.09 · a tela da senha aberta sem o link do e-mail não deixa trocar a senha', async () => {
    comLink(null);
    abrir('/senha/nova');
    expect(await screen.findByRole('heading', { name: 'Este link não vale mais' })).toBeInTheDocument();
  });

  it('CA-1.11 · "Entrar no sistema" abre o login com o e-mail preenchido', async () => {
    const roteador = abrir('/senha/criada?email=victor@heptacore.com.br');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar no sistema' }));
    await act(async () => {});
    expect(roteador.state.location.pathname).toBe('/entrar');
    expect(screen.getByLabelText('E-mail')).toHaveValue('victor@heptacore.com.br');
  });
});
