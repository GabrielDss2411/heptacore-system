import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Aviso, Botao, BotaoTexto, CampoRotulado, Icone } from '@heptacore/componentes';
import { Entrada } from '../../casca/Entrada';
import { comEmail } from '../../casca/navegar';
import { erroDoEmail } from '../../casca/conferir';
import { pedirLink } from '../../servidor/acesso';

// Fluxo 1 · Login, passo 1.2.1: pedir o link para criar uma senha nova.
export function SenhaPedir() {
  const [busca] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState(busca.get('email') ?? '');
  const [erro, setErro] = useState('');
  const [semConexao, setSemConexao] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const conferir = () => {
    const e = erroDoEmail(email);
    setErro(e);
    if (e) document.getElementById('email')?.focus();
    return !e;
  };
  useEffect(() => {
    if (busca.get('verificar')) conferir();
  }, []);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (carregando || !conferir()) return;
    setCarregando(true);
    setSemConexao(false);
    if (!(await pedirLink(email))) {
      setCarregando(false);
      setSemConexao(true);
      return;
    }
    navigate(comEmail('/senha/enviada', email));
  }

  return (
    <Entrada>
      <div className="tela__icone">
        <Icone nome="chave" />
      </div>
      <h1 className="tela__titulo">Criar uma senha nova</h1>
      <p className="tela__texto">Digite o e-mail da sua conta. Vamos mandar um link para você criar a senha.</p>
      <form className="tela__conteudo" onSubmit={enviar} noValidate>
        {semConexao && (
          <Aviso className="tela__aviso" tipo="erro" icone="sem-conexao" titulo="Não deu para enviar o link">
            Confira a sua internet e tente de novo. O que você digitou continua aqui.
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
          autoFocus
          required
          value={email}
          erro={erro}
          onChange={(e) => {
            setEmail(e.target.value);
            setErro('');
          }}
        />
        <div className="tela__acao">
          <Botao variante="principal" type="submit" carregando={carregando} textoCarregando="Enviando…">
            Enviar o link
          </Botao>
          <BotaoTexto className="tela__voltar" icone="seta-voltar" onClick={() => navigate(comEmail('/entrar', email))}>
            Voltar para o login
          </BotaoTexto>
        </div>
      </form>
    </Entrada>
  );
}
