import type { Exemplo } from '../../manual/tipos';
import { Selo } from './Selo';

export const exemplos: Exemplo[] = [
  {
    titulo: 'As etapas do funil',
    Exemplo: () => (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <Selo tom="inicio">Lead frio</Selo>
        <Selo tom="meio">Diagnóstico marcado</Selo>
        <Selo tom="fim">Proposta enviada</Selo>
        <Selo tom="ganho">Ganho</Selo>
        <Selo>Perdido · preço</Selo>
      </div>
    ),
    codigo: `<Selo tom="inicio">Lead frio</Selo>
<Selo tom="meio">Diagnóstico marcado</Selo>
<Selo tom="fim">Proposta enviada</Selo>
<Selo tom="ganho">Ganho</Selo>
<Selo>Perdido · preço</Selo>`,
  },
  {
    titulo: 'Alerta e atenção',
    Exemplo: () => (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <Selo tom="alerta">Sem resposta</Selo>
        <Selo tom="atencao">Atenção</Selo>
      </div>
    ),
    codigo: `<Selo tom="alerta">Sem resposta</Selo>
<Selo tom="atencao">Atenção</Selo>`,
  },
];
