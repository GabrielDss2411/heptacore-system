import type { Exemplo } from '../../manual/tipos';
import { BotaoTexto } from './BotaoTexto';

export const exemplos: Exemplo[] = [
  {
    titulo: 'Sozinho e com ícone',
    Exemplo: () => (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <BotaoTexto>Limpar filtros</BotaoTexto>
        <BotaoTexto icone="relogio">Enviar de novo</BotaoTexto>
        <BotaoTexto disabled>Desabilitado</BotaoTexto>
      </div>
    ),
    codigo: `<BotaoTexto>Limpar filtros</BotaoTexto>
<BotaoTexto icone="relogio">Enviar de novo</BotaoTexto>`,
  },
];
