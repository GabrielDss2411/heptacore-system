import type { Exemplo } from '../../manual/tipos';
import { BotaoIcone } from './BotaoIcone';

export const exemplos: Exemplo[] = [
  {
    titulo: 'Fechar e outros',
    descricao: 'Passe o mouse para ver a dica.',
    Exemplo: () => (
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <BotaoIcone icone="fechar" rotulo="Fechar" />
        <BotaoIcone icone="mais" rotulo="Novo lead" />
        <BotaoIcone icone="fechar" rotulo="Fechar" disabled />
      </div>
    ),
    codigo: `<BotaoIcone icone="fechar" rotulo="Fechar" onClick={fechar} />`,
  },
];
