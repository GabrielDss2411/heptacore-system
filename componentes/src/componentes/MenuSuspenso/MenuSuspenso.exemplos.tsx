import { useState } from 'react';
import type { Exemplo } from '../../manual/tipos';
import { Botao } from '../Botao/Botao';
import { MenuSuspenso } from './MenuSuspenso';

function DoLead() {
  const [feito, setFeito] = useState('Nenhuma ação ainda.');
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <MenuSuspenso
        rotulo="Mais ações do lead"
        itens={[
          { texto: 'Copiar o WhatsApp', icone: 'copiar', aoEscolher: () => setFeito('WhatsApp copiado.') },
          { texto: 'Mudar o dono', icone: 'pessoas', aoEscolher: () => setFeito('Mudar o dono.') },
          { texto: 'Abrir no funil', icone: 'funil', aoEscolher: () => setFeito('Abrir no funil.') },
          'separador',
          { texto: 'Marcar como perdido', icone: 'lixeira', perigo: true, aoEscolher: () => setFeito('Marcar como perdido.') },
        ]}
      />
      <span style={{ fontSize: '0.875rem', color: 'var(--cor-texto-paragrafo)' }}>{feito}</span>
    </div>
  );
}

export const exemplos: Exemplo[] = [
  {
    titulo: 'As ações de um lead',
    descricao: 'O botão dos três pontos, com a ação de perigo no fim, depois do separador.',
    Exemplo: DoLead,
    codigo: `<MenuSuspenso rotulo="Mais ações do lead" itens={[
  { texto: 'Copiar o WhatsApp', icone: 'copiar', aoEscolher: copiar },
  { texto: 'Mudar o dono', icone: 'pessoas', aoEscolher: mudarDono },
  'separador',
  { texto: 'Marcar como perdido', icone: 'lixeira', perigo: true, aoEscolher: perder },
]} />`,
  },
  {
    titulo: 'Com outro botão',
    descricao: 'O gatilho pode ser um Botao, quando o menu precisa de um nome à mostra.',
    Exemplo: () => (
      <MenuSuspenso
        rotulo="Exportar a lista"
        alinhar="inicio"
        gatilho={<Botao tamanho="p" iconeDepois="chevron-baixo">Exportar</Botao>}
        itens={[
          { texto: 'Planilha (.csv)', icone: 'documento', aoEscolher: () => {} },
          { texto: 'PDF', icone: 'documento', aoEscolher: () => {}, desativado: true },
        ]}
      />
    ),
    codigo: `<MenuSuspenso rotulo="Exportar a lista" alinhar="inicio" gatilho={<Botao tamanho="p" iconeDepois="chevron-baixo">Exportar</Botao>} itens={…} />`,
  },
];
