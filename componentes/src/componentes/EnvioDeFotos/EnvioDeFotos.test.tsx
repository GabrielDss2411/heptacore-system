// Os critérios de aceite do EnvioDeFotos.md, um teste por critério, com o mesmo número.
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { semProblemasDeAcessibilidade } from '../../../testes/acessibilidade';
import { EnvioDeFotos, type Foto } from './EnvioDeFotos';

const arquivo = (nome: string, tipo: string, bytes: number) => {
  const f = new File(['x'], nome, { type: tipo });
  Object.defineProperty(f, 'size', { value: bytes });
  return f;
};
const MB = 1024 * 1024;

function Envio({ iniciais = [] as Foto[], erro }: { iniciais?: Foto[]; erro?: string }) {
  const [fotos, setFotos] = useState<Foto[]>(iniciais);
  return <EnvioDeFotos rotulo="Fotos" fotos={fotos} aoMudar={setFotos} erro={erro} />;
}
const entrada = (c: HTMLElement) => c.querySelector<HTMLInputElement>('input[type="file"]')!;
const fotosProntas = (n: number): Foto[] => Array.from({ length: n }, (_, i) => ({ id: 'f' + i, nome: `foto-${i + 1}.png`, tamanho: 100 * 1024, url: '' }));

describe('EnvioDeFotos', () => {
  it('CA-ENVIODEFOTOS.01 · o rótulo, a chamada e a ajuda aparecem', () => {
    render(<Envio />);
    expect(screen.getByRole('group', { name: 'Fotos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'escolha no computador' })).toBeInTheDocument();
    expect(screen.getByText('Até 5 fotos em JPG, PNG ou WebP, com até 5 MB cada.')).toBeInTheDocument();
  });

  it('CA-ENVIODEFOTOS.02 · duas fotos entram na lista, com o nome e o tamanho', async () => {
    const { container } = render(<Envio />);
    await userEvent.upload(entrada(container), [arquivo('a.png', 'image/png', 300 * 1024), arquivo('b.png', 'image/png', 2 * MB)]);
    const lista = screen.getByRole('list', { name: '2 de 5 fotos' });
    expect(lista).toHaveTextContent('a.png');
    expect(lista).toHaveTextContent('300 KB');
    expect(lista).toHaveTextContent('2 MB');
  });

  it('CA-ENVIODEFOTOS.03 · a foto de 8 MB não entra, com o motivo', () => {
    const { container } = render(<Envio />);
    fireEvent.change(entrada(container), { target: { files: [arquivo('tela.png', 'image/png', 8 * MB)] } });
    expect(screen.getByRole('alert')).toHaveTextContent('tela.png não entrou: tem 8 MB, e o máximo é 5 MB.');
    expect(screen.queryByRole('list', { name: /fotos/ })).toBeNull();
  });

  it('CA-ENVIODEFOTOS.04 · o PDF não entra', () => {
    const { container } = render(<Envio />);
    fireEvent.change(entrada(container), { target: { files: [arquivo('contrato.pdf', 'application/pdf', MB)] } });
    expect(screen.getByRole('alert')).toHaveTextContent('contrato.pdf não entrou: só fotos em JPG, PNG ou WebP.');
  });

  it('CA-ENVIODEFOTOS.05 · além do limite, só cabe uma', () => {
    const { container } = render(<Envio iniciais={fotosProntas(4)} />);
    fireEvent.change(entrada(container), { target: { files: [arquivo('quinta.png', 'image/png', MB), arquivo('sexta.png', 'image/png', MB)] } });
    expect(screen.getByRole('list', { name: '5 de 5 fotos' })).toHaveTextContent('quinta.png');
    expect(screen.getByRole('alert')).toHaveTextContent('sexta.png não entrou: o limite é de 5 fotos.');
  });

  it('CA-ENVIODEFOTOS.06 · "Tirar" tira a foto da lista', async () => {
    render(<Envio iniciais={fotosProntas(2)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Tirar foto-1.png' }));
    expect(screen.getByRole('list', { name: '1 de 5 fotos' })).not.toHaveTextContent('foto-1.png');
  });

  it('CA-ENVIODEFOTOS.07 · com cinco fotos, a chamada diz que chegou ao limite', () => {
    render(<Envio iniciais={fotosProntas(5)} />);
    expect(screen.getByText(/Você chegou ao limite de 5 fotos/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'escolha no computador' })).toBeNull();
  });

  it('CA-ENVIODEFOTOS.08 · arrastar e soltar põe as fotos na lista', () => {
    const { container } = render(<Envio />);
    const area = container.querySelector('svg')!.parentElement!;
    fireEvent.drop(area, { dataTransfer: { files: [arquivo('solta.webp', 'image/webp', MB)] } });
    expect(screen.getByRole('list', { name: '1 de 5 fotos' })).toHaveTextContent('solta.webp');
  });

  it('CA-ENVIODEFOTOS.09 · sem problemas de acessibilidade', async () => {
    const { container } = render(
      <div>
        <Envio />
        <Envio iniciais={fotosProntas(2)} />
        <Envio erro="Mande pelo menos uma foto do erro." />
      </div>,
    );
    expect(await semProblemasDeAcessibilidade(container)).toEqual([]);
  });
});
