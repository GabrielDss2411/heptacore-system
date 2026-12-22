import type { Exemplo } from '../../manual/tipos';
import { Link } from '../Link/Link';
import { CampoRotulado } from './CampoRotulado';

const coluna = { display: 'grid', gap: '1.25rem', width: '22.5rem', maxWidth: '100%' } as const;

export const exemplos: Exemplo[] = [
  {
    titulo: 'O login',
    descricao: 'O e-mail e a senha, com o olho e o "Esqueci a senha" na linha do rótulo.',
    Exemplo: () => (
      <div style={coluna}>
        <CampoRotulado rotulo="E-mail" type="email" autoComplete="email" placeholder="nome@empresa.com.br" />
        <CampoRotulado
          rotulo="Senha"
          type="password"
          autoComplete="current-password"
          defaultValue="hepta2026"
          acao={<Link href="#senha-pedir" tamanho="nota">Esqueci a senha</Link>}
        />
      </div>
    ),
    codigo: `<CampoRotulado rotulo="E-mail" type="email" autoComplete="email" />
<CampoRotulado
  rotulo="Senha"
  type="password"
  autoComplete="current-password"
  acao={<Link href="/senha-pedir" tamanho="nota">Esqueci a senha</Link>}
/>`,
  },
  {
    titulo: 'A ajuda e o erro',
    Exemplo: () => (
      <div style={coluna}>
        <CampoRotulado rotulo="Senha nova" type="password" ajuda="Pelo menos 8 caracteres." />
        <CampoRotulado
          rotulo="E-mail"
          type="email"
          defaultValue="nome@empresa"
          erro="Confira o e-mail. Ele precisa ter o @ e o domínio, como nome@heptacore.com.br."
        />
      </div>
    ),
    codigo: `<CampoRotulado rotulo="Senha nova" type="password" ajuda="Pelo menos 8 caracteres." />
<CampoRotulado rotulo="E-mail" erro="Confira o e-mail. Ele precisa ter o @ e o domínio." />`,
  },
  {
    titulo: 'Texto longo e escolha',
    Exemplo: () => (
      <div style={coluna}>
        <CampoRotulado
          tipo="escolha"
          rotulo="Etapa"
          opcoes={[
            { valor: 'frio', texto: 'Lead frio' },
            { valor: 'diagnostico', texto: 'Diagnóstico marcado' },
            { valor: 'proposta', texto: 'Proposta enviada' },
          ]}
        />
        <CampoRotulado tipo="longo" rotulo="Nota de passagem" ajuda="O que o closer precisa saber antes da conversa." />
      </div>
    ),
    codigo: `<CampoRotulado tipo="escolha" rotulo="Etapa" opcoes={etapas} />
<CampoRotulado tipo="longo" rotulo="Nota de passagem" ajuda="O que o closer precisa saber." />`,
  },
];
