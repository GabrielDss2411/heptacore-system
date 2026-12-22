import type { Exemplo } from '../../manual/tipos';
import { Link } from '../Link/Link';
import { Aviso } from './Aviso';

const coluna = { display: 'grid', gap: '1rem', width: '26rem', maxWidth: '100%' } as const;

export const exemplos: Exemplo[] = [
  {
    titulo: 'Os avisos do login',
    Exemplo: () => (
      <div style={coluna}>
        <Aviso tipo="erro" titulo="E-mail ou senha incorretos">
          Confira e tente de novo. Se não lembrar a senha, crie uma nova.
        </Aviso>
        <Aviso tipo="erro" icone="relogio" titulo="Acesso pausado por 15 minutos">
          Foram muitas tentativas seguidas com este e-mail. Espere ou crie uma senha nova para entrar agora.
          <Link href="#senha-pedir">Criar uma senha nova</Link>
        </Aviso>
        <Aviso tipo="erro" icone="sem-conexao" titulo="Não deu para conectar">
          Confira a sua internet e clique em Entrar de novo. O que você digitou continua aqui.
        </Aviso>
      </div>
    ),
    codigo: `<Aviso tipo="erro" titulo="E-mail ou senha incorretos">
  Confira e tente de novo. Se não lembrar a senha, crie uma nova.
</Aviso>`,
  },
  {
    titulo: 'Informação',
    Exemplo: () => (
      <div style={coluna}>
        <Aviso titulo="Os leads do site entram sozinhos">O formulário do site cria o lead aqui, com a origem preenchida.</Aviso>
      </div>
    ),
    codigo: `<Aviso titulo="Os leads do site entram sozinhos">
  O formulário do site cria o lead aqui, com a origem preenchida.
</Aviso>`,
  },
];
