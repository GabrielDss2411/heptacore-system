import { vi } from 'vitest';
import { CLIENTES, CONTRATOS, PROJETOS } from '../src/dados/clientes';
import { PROJETOS_INTERNOS } from '../src/dados/internos';
import { AREAS, TREINAMENTOS } from '../src/dados/projetos-extra';
import type { DadosDaCarteira } from '../src/servidor/carteira';
import { naHora } from './na-hora';

// A carteira dos testes, no lugar do src/servidor/carteira.ts: os dados de exemplo do app (src/dados/), uma cópia nova a
// cada tela aberta, e as ações que respondem "gravado" na hora. Nenhum teste fala com o Supabase de verdade.
const copia = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

export const lerCarteira = vi.fn((): Promise<DadosDaCarteira> =>
  naHora(copia({ clientes: CLIENTES, projetos: [...PROJETOS, ...PROJETOS_INTERNOS], areas: AREAS, materiais: TREINAMENTOS, contratos: CONTRATOS })),
);
const gravado = () => naHora<void>(undefined);
export const mudarSaude = vi.fn((..._: unknown[]) => gravado());
export const mudarFase = vi.fn((..._: unknown[]) => gravado());
export const avancarProjeto = vi.fn((..._: unknown[]) => gravado());
export const clienteRespondeu = vi.fn((..._: unknown[]) => gravado());
export const assinar = vi.fn((..._: unknown[]) => gravado());
export const pagar = vi.fn((..._: unknown[]) => gravado());
export const anotarContrato = vi.fn((..._: unknown[]) => gravado());
export const adicionarMaterial = vi.fn((..._: unknown[]) => gravado());
