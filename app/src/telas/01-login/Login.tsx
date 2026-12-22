import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { Aviso, Botao, CampoRotulado, Link } from '@heptacore/componentes';
import { Entrada } from '../../casca/Entrada';
import { comEmail, useIr } from '../../casca/navegar';
import { useSessao } from '../../casca/Sessao';
import type { ErroDoLogin } from '../../servidor/acesso';
import { erroDoEmail } from '../../casca/conferir';

// Fluxo 1 · Login, passos 1.1.1 a 1.1.2 (2-especificacao/flows/01-login.md). Persona: P1, a equipe da HeptaCore.
// Os estados pelo endereço, como no protótipo: ?erro=credenciais|bloqueio|conexao, ?verificar=1 e ?email=.

export function Login() {
  const [busca] = useSearchParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const ir = useIr();
  const { entrar } = useSessao();
  const erroInicial = busca.get('erro') as ErroDoLogin | null;
  const [email, setEmail] = useState(busca.get('email') ?? '');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState({ email: '', senha: '' });
  const [aviso, setAviso] = useState<ErroDoLogin | null>(erroInicial);
  const [carregando, setCarregando] = useState(false);

  function conferir() {
    const novos = { email: erroDoEmail(email), senha: senha ? '' : 'Digite a sua senha.' };
    setErros(novos);
    const primeiro = novos.email ? 'email' : novos.senha ? 'senha' : null;
    if (primeiro) document.getElementById(primeiro)?.focus();
    return !primeiro;
  }

  useEffect(() => {
    if (busca.get('verificar')) conferir();
    if (erroInicial === 'credenciais') document.getElementById('senha')?.focus();
    // só ao abrir a tela
  }, []);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (carregando || !conferir()) return;
    setAviso(null);
    setCarregando(true);
    const r = await entrar(email, senha);
    if ('erro' in r) {
      setCarregando(false);
      setAviso(r.erro);
      if (r.erro === 'credenciais') {
        setSenha('');
        document.getElementById('senha')?.focus();
      }
      return;
    }
    // volta para a página que a pessoa tentou abrir (RN-1.10); sem ela, o administrador vai para o Início, e o cliente,
    // para o portal dele (RN-12.02). O cliente só volta para uma página do portal.
    const de = (state as { de?: string } | null)?.de;
    if (r.sessao.papel === 'cliente') navigate(de?.startsWith('/portal') ? de : '/portal', { replace: true });
    else navigate(de ?? '/', { replace: true });
  }

  return (
    <Entrada>
      <h1 className="tela__titulo">Entrar no sistema</h1>
      <p className="tela__texto">Use o e-mail e a senha da sua conta.</p>
      <form className="tela__conteudo" onSubmit={enviar} noValidate>
        {aviso === 'credenciais' && (
          <Aviso className="tela__aviso" tipo="erro" titulo="E-mail ou senha incorretos">
            Confira e tente de novo. Se não lembrar a senha, crie uma nova.
          </Aviso>
        )}
        {aviso === 'bloqueio' && (
          <Aviso className="tela__aviso" tipo="erro" icone="relogio" titulo="Muitas tentativas seguidas">
            Espere alguns minutos e tente de novo. Se não lembrar a senha, crie uma nova.
            <Link {...ir(comEmail('/senha/pedir', email))}>Criar uma senha nova</Link>
          </Aviso>
        )}
        {aviso === 'conexao' && (
          <Aviso className="tela__aviso" tipo="erro" icone="sem-conexao" titulo="Não deu para conectar">
            Confira a sua internet e clique em Entrar de novo. O que você digitou continua aqui.
          </Aviso>
        )}
        <CampoRotulado
          rotulo="E-mail"
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus={erroInicial !== 'credenciais'}
          required
          value={email}
          erro={erros.email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErros((x) => ({ ...x, email: '' }));
          }}
        />
        <CampoRotulado
          rotulo="Senha"
          id="senha"
          name="senha"
          type="password"
          autoComplete="current-password"
          required
          value={senha}
          erro={erros.senha}
          acao={
            <Link tamanho="nota" {...ir(comEmail('/senha/pedir', email))}>
              Esqueci a senha
            </Link>
          }
          onChange={(e) => {
            setSenha(e.target.value);
            setErros((x) => ({ ...x, senha: '' }));
          }}
        />
        <div className="tela__acao">
          <Botao variante="principal" type="submit" carregando={carregando} textoCarregando="Entrando…">
            Entrar
          </Botao>
        </div>
      </form>
    </Entrada>
  );
}
