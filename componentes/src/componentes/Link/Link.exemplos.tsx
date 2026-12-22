import type { Exemplo } from '../../manual/tipos';
import { Link } from './Link';

export const exemplos: Exemplo[] = [
  {
    titulo: 'No texto e na nota',
    Exemplo: () => (
      <div style={{ display: 'grid', gap: '0.75rem', maxWidth: '28rem' }}>
        <p style={{ margin: 0, color: 'var(--cor-texto-paragrafo)' }}>
          Espere ou <Link href="#senha-pedir">crie uma senha nova</Link> para entrar agora.
        </p>
        <Link href="#contrato" tamanho="nota">Ver o contrato assinado</Link>
      </div>
    ),
    codigo: `<Link href="/senha-pedir">crie uma senha nova</Link>
<Link href="/contratos/1" tamanho="nota">Ver o contrato assinado</Link>`,
  },
];
