import { useState } from 'react';
import type { Exemplo } from '../../manual/tipos';
import { EnvioDeFotos, type Foto } from './EnvioDeFotos';

const coluna = { width: '28rem', maxWidth: '100%' } as const;
const kb = 1024;

function Vazio() {
  const [fotos, setFotos] = useState<Foto[]>([]);
  return <div style={coluna}><EnvioDeFotos rotulo="Fotos" fotos={fotos} aoMudar={setFotos} /></div>;
}

function ComFotos() {
  const [fotos, setFotos] = useState<Foto[]>([
    { id: 'a', nome: 'erro-no-orcamento.png', tamanho: 412 * kb, url: '' },
    { id: 'b', nome: 'tela-de-clientes.jpg', tamanho: 1.8 * kb * kb, url: '' },
  ]);
  return <div style={coluna}><EnvioDeFotos rotulo="Fotos" fotos={fotos} aoMudar={setFotos} /></div>;
}

function ComErro() {
  const [fotos, setFotos] = useState<Foto[]>([]);
  return <div style={coluna}><EnvioDeFotos rotulo="Fotos" fotos={fotos} aoMudar={setFotos} erro="Mande pelo menos uma foto do erro." /></div>;
}

export const exemplos: Exemplo[] = [
  {
    titulo: 'As fotos do ticket, vazio',
    descricao: 'O cliente arrasta as fotos ou clica em "escolha no computador". Até 5 fotos em JPG, PNG ou WebP, com até 5 MB cada.',
    Exemplo: Vazio,
    codigo: `const [fotos, setFotos] = useState<Foto[]>([]);
<EnvioDeFotos rotulo="Fotos" fotos={fotos} aoMudar={setFotos} />`,
  },
  {
    titulo: 'Com duas fotos',
    descricao: 'Cada foto com a miniatura, o nome, o tamanho e o X para tirar.',
    Exemplo: ComFotos,
    codigo: `<EnvioDeFotos rotulo="Fotos" fotos={fotos} aoMudar={setFotos} />`,
  },
  {
    titulo: 'Com o erro do formulário',
    Exemplo: ComErro,
    codigo: `<EnvioDeFotos rotulo="Fotos" fotos={fotos} aoMudar={setFotos} erro="Mande pelo menos uma foto do erro." />`,
  },
];
