import { useState } from 'react';
import type { Exemplo } from '../../manual/tipos';
import { Botao } from './Botao';

function Carregando() {
  const [carregando, setCarregando] = useState(false);
  const entrar = () => {
    setCarregando(true);
    setTimeout(() => setCarregando(false), 1800);
  };
  return (
    <div style={{ width: '22.5rem', maxWidth: '100%' }}>
      <Botao variante="principal" carregando={carregando} textoCarregando="Entrando…" onClick={entrar}>
        Entrar
      </Botao>
    </div>
  );
}

export const exemplos: Exemplo[] = [
  {
    titulo: 'Principal e contorno',
    descricao: 'Um principal por tela; as outras ações em contorno.',
    Exemplo: () => (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <Botao variante="principal" tamanho="p">Salvar a proposta</Botao>
        <Botao tamanho="p">Cancelar</Botao>
      </div>
    ),
    codigo: `<Botao variante="principal" tamanho="p">Salvar a proposta</Botao>
<Botao tamanho="p">Cancelar</Botao>`,
  },
  {
    titulo: 'No formulário (tamanho m)',
    descricao: 'Na largura toda da coluna, como no login.',
    Exemplo: () => (
      <div style={{ display: 'grid', gap: '0.75rem', width: '22.5rem', maxWidth: '100%' }}>
        <Botao variante="principal" type="submit">Entrar</Botao>
        <Botao>Criar uma senha nova</Botao>
      </div>
    ),
    codigo: `<Botao variante="principal" type="submit">Entrar</Botao>
<Botao>Criar uma senha nova</Botao>`,
  },
  {
    titulo: 'Carregando',
    descricao: 'Clique para ver: o texto muda, o ícone gira e o botão trava.',
    Exemplo: Carregando,
    codigo: `<Botao variante="principal" carregando={enviando} textoCarregando="Entrando…">
  Entrar
</Botao>`,
  },
  {
    titulo: 'Com ícone e desabilitado',
    Exemplo: () => (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <Botao variante="principal" tamanho="p" icone="mais">Novo lead</Botao>
        <Botao tamanho="p" iconeDepois="seta">Ver todos</Botao>
        <Botao variante="principal" tamanho="p" disabled>Desabilitado</Botao>
      </div>
    ),
    codigo: `<Botao variante="principal" tamanho="p" icone="mais">Novo lead</Botao>
<Botao tamanho="p" iconeDepois="seta">Ver todos</Botao>`,
  },
];
