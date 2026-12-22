import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Aviso, Botao, BotaoTexto, CampoRotulado, Icone } from '@heptacore/componentes';
import { Entrada } from '../../casca/Entrada';
import { comEmail } from '../../casca/navegar';
import { emailDoLink, salvarSenha } from '../../servidor/acesso';

// Fluxo 1 · Login, passo 1.2.3: criar a senha nova pelo link do e-mail, ou a primeira senha pelo link do convite. Quem
// diz se o link vale é o servidor; ?link=vencido mostra o estado do link vencido ou já usado (1.2.3.2).
const MINIMO = 8;

export function SenhaNova() {
  const [busca] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [link, setLink] = useState<'abrindo' | 'vale' | 'vencido'>(busca.get('link') === 'vencido' ? 'vencido' : 'abrindo');
  const [semConexao, setSemConexao] = useState(false);
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const conferir = () => {
    const e = !senha ? 'Digite a senha nova.' : senha.length < MINIMO ? `A senha precisa ter pelo menos ${MINIMO} caracteres.` : '';
    setErro(e);
    if (e) document.getElementById('senha')?.focus();
    return !e;
  };
  useEffect(() => {
    if (link === 'vencido') return;
    let valendo = true;
    emailDoLink().then((e) => {
      if (!valendo) return;
      setEmail(e ?? '');
      setLink(e ? 'vale' : 'vencido');
    });
    return () => {
      valendo = false;
    };
  }, []);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (carregando || !conferir()) return;
    setCarregando(true);
    setSemConexao(false);
    const e2 = await salvarSenha(senha);
    if (!e2) return navigate(comEmail('/senha/criada', email), { replace: true });
    setCarregando(false);
    if (e2 === 'vencido') setLink('vencido');
    else if (e2 === 'conexao') setSemConexao(true);
    else {
      setErro(e2 === 'igual' ? 'A senha nova precisa ser diferente da atual.' : 'Esta senha é fácil de descobrir. Escolha outra.');
      document.getElementById('senha')?.focus();
    }
  }

  if (link === 'abrindo') {
    return (
      <Entrada>
        <p className="tela__texto" role="status">Conferindo o link…</p>
      </Entrada>
    );
  }

  if (link === 'vencido') {
    return (
      <Entrada>
        <div className="tela__icone">
          <Icone nome="relogio" />
        </div>
        <h1 className="tela__titulo">Este link não vale mais</h1>
        <p className="tela__texto">O link vale por 1 hora e funciona uma vez só. Peça um link novo para criar a senha.</p>
        <div className="tela__acao">
          <Botao variante="principal" onClick={() => navigate(comEmail('/senha/pedir', email))}>
            Pedir um link novo
          </Botao>
          <BotaoTexto className="tela__voltar" icone="seta-voltar" onClick={() => navigate(comEmail('/entrar', email))}>
            Voltar para o login
          </BotaoTexto>
        </div>
      </Entrada>
    );
  }

  return (
    <Entrada>
      <div className="tela__icone">
        <Icone nome="chave" />
      </div>
      <h1 className="tela__titulo">Crie a sua senha nova</h1>
      <p className="tela__texto">
        Para a conta <strong>{email}</strong>.
      </p>
      <form className="tela__conteudo" onSubmit={enviar} noValidate>
        {semConexao && (
          <Aviso className="tela__aviso" tipo="erro" icone="sem-conexao" titulo="Não deu para salvar a senha">
            Confira a sua internet e tente de novo. O que você digitou continua aqui.
          </Aviso>
        )}
        {/* o e-mail escondido ajuda o gerenciador de senhas a guardar a senha na conta certa */}
        <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
        <CampoRotulado
          rotulo="Senha nova"
          id="senha"
          name="senha"
          type="password"
          autoComplete="new-password"
          minLength={MINIMO}
          autoFocus
          required
          value={senha}
          ajuda={`Pelo menos ${MINIMO} caracteres.`}
          erro={erro}
          onChange={(e) => {
            setSenha(e.target.value);
            setErro('');
          }}
        />
        <div className="tela__acao">
          <Botao variante="principal" type="submit" carregando={carregando} textoCarregando="Salvando…">
            Salvar a senha
          </Botao>
        </div>
      </form>
    </Entrada>
  );
}
