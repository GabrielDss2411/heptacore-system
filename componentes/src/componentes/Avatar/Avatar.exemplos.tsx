import type { Exemplo } from '../../manual/tipos';
import { Avatar } from './Avatar';

export const exemplos: Exemplo[] = [
  {
    titulo: 'Ao lado do nome e sozinho',
    descricao: 'Na lista, com o nome; no card do funil, sozinho e menor.',
    Exemplo: () => (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center' }}>
        <span style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.875rem' }}>
          <Avatar nome="Gabriel Souza" /> Gabriel Souza
        </span>
        <Avatar nome="Victor Bezerra" tamanho="p" sozinho />
      </div>
    ),
    codigo: `<Avatar nome="Gabriel Souza" /> Gabriel Souza
<Avatar nome="Victor Bezerra" tamanho="p" sozinho />`,
  },
];
