// Os critérios de aceite do Avatar.md, um teste por critério, com o mesmo número.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('CA-AVATAR.01 · as iniciais do primeiro e do último nome', () => {
    render(<Avatar nome="gabriel de souza" />);
    expect(screen.getByText('GS')).toBeInTheDocument();
  });

  it('CA-AVATAR.02 · um nome só, uma inicial', () => {
    render(<Avatar nome="Victor" />);
    expect(screen.getByText('V')).toBeInTheDocument();
  });

  it('CA-AVATAR.03 · ao lado do nome, não é lido', () => {
    render(<Avatar nome="Gabriel Souza" />);
    expect(screen.getByText('GS')).toHaveAttribute('aria-hidden', 'true');
  });

  it('CA-AVATAR.04 · sozinho, lê o nome completo', () => {
    render(<Avatar nome="Gabriel Souza" sozinho />);
    expect(screen.getByRole('img', { name: 'Gabriel Souza' })).toBeInTheDocument();
  });

  it('CA-AVATAR.05 · sem problemas de acessibilidade', async () => {
    const { container } = render(
      <div>
        <Avatar nome="Gabriel Souza" /> Gabriel Souza
        <Avatar nome="Victor Bezerra" tamanho="p" sozinho />
      </div>,
    );
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
