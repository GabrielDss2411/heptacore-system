import type { Projeto } from './tipos';

// Os projetos internos da HeptaCore (Operações › Projetos, fluxo 12, RN-12.06): o que a HeptaCore constrói para ela mesma,
// com as mesmas seis etapas do Método Hepta. Fictícios, para o protótipo; na stack, vêm da API dos projetos.

const VICTOR = { ini: 'VM', nome: 'Victor' };
const GABRIEL = { ini: 'GA', nome: 'Gabriel' };

export const PROJETOS_INTERNOS: Projeto[] = [
  {
    id: 'interno-site', nome: 'Site novo da HeptaCore', cliente: '', tipo: 'Site', fase: 2, comecou: '2026-11-10', prazo: '2026-12-18', resp: VICTOR,
    historico: [{ quando: '28/11', texto: 'Foi para Construção · Victor' }, { quando: '10/11', texto: 'Projeto aberto · Victor' }], espera: null, noAr: null, interno: true,
  },
  {
    id: 'interno-portal', nome: 'O portal do cliente no sistema', cliente: '', tipo: 'Sistema', fase: 1, comecou: '2026-12-01', prazo: '2027-01-15', resp: GABRIEL,
    historico: [{ quando: '03/12', texto: 'Foi para Desenho · Gabriel' }, { quando: '01/12', texto: 'Projeto aberto · Gabriel' }], espera: null, noAr: null, interno: true,
  },
  {
    id: 'interno-follow-up', nome: 'Follow-up automático das propostas', cliente: '', tipo: 'Automação', fase: 3, comecou: '2026-11-03', prazo: '2026-12-03', resp: VICTOR,
    historico: [{ quando: '25/11', texto: 'Foi para Integração · Victor' }, { quando: '03/11', texto: 'Projeto aberto · Victor' }], espera: null, noAr: null, interno: true,
  },
  {
    id: 'interno-instagram', nome: 'Funil do Instagram', cliente: '', tipo: 'Funil', fase: 5, comecou: '2026-10-01', prazo: '2026-11-20', resp: GABRIEL,
    historico: [{ quando: '20/11', texto: 'No ar. Foi para Acompanhamento · Gabriel' }, { quando: '01/10', texto: 'Projeto aberto · Gabriel' }], espera: null, noAr: '2026-11-20', interno: true,
  },
];
