import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Botao, BotaoTexto, Icone } from '@heptacore/componentes';
import { Entrada } from '../../casca/Entrada';
import { comEmail } from '../../casca/navegar';
import { pedirLink } from '../../servidor/acesso';

// Fluxo 1 · Login, passo 1.2.2. "Enviar de novo" só libera depois de 60 segundos (CA-1.08), para não encher a caixa de
// entrada; a cada envio, o tempo volta.
const ESPERA = 60;

export function SenhaEnviada() {
  const [busca] = useSearchParams();
  const navigate = useNavigate();
  const email = busca.get('email') ?? '';
  const [fim, setFim] = useState(() => Date.now() + ESPERA * 1000);
  const [agora, setAgora] = useState(() => Date.now());
  const [reenviado, setReenviado] = useState('');

  useEffect(() => {
    const relogio = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(relogio);
  }, []);

  const falta = Math.max(0, Math.ceil((fim - agora) / 1000));
  const [enviando, setEnviando] = useState(false);
  const reenviar = async () => {
    setEnviando(true);
    const deu = await pedirLink(email);
    setEnviando(false);
    if (!deu) {
      setReenviado('Não deu para enviar. Confira a sua internet e tente de novo.');
      return;
    }
    setReenviado('Se o e-mail tiver conta, outro link está a caminho. O anterior não vale mais.');
    setFim(Date.now() + ESPERA * 1000);
    setAgora(Date.now());
  };

  return (
    <Entrada>
      <div className="tela__icone">
        <Icone nome="envelope" />
      </div>
      <h1 className="tela__titulo">Confira o seu e-mail</h1>
      <p className="tela__texto">
        Se <strong>{email || 'o seu e-mail'}</strong> tiver conta, o link chega em alguns minutos. Ele vale por 1 hora.
      </p>
      <div className="tela__acao">
        <p className="tela__nota">Não chegou? Olhe a caixa de spam ou envie de novo.</p>
        <Botao disabled={falta > 0 || !email} carregando={enviando} textoCarregando="Enviando…" onClick={reenviar}>
          {falta > 0 ? `Enviar de novo em ${Math.floor(falta / 60)}:${String(falta % 60).padStart(2, '0')}` : 'Enviar de novo'}
        </Botao>
        <p className="tela__nota" role="status">
          {reenviado}
        </p>
        <BotaoTexto className="tela__voltar" icone="seta-voltar" onClick={() => navigate(comEmail('/entrar', email))}>
          Voltar para o login
        </BotaoTexto>
      </div>
    </Entrada>
  );
}
