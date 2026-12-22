import type { Lancamento } from '../financeiro/regras';

// Os lançamentos fictícios do financeiro (fluxo 11), de julho a dezembro de 2026, para ver a tela pronta antes dos dados
// reais (registrados em "Dados fictícios" do briefing). As parcelas dos contratos não estão aqui: elas vêm dos contratos
// (dados/clientes.ts), como na RN-11.06. Hoje, no sistema, é 05/12/2026.

/** Um lançamento que se repete todo mês, pago de um mês até outro, e previsto no último quando `previstoEm` é dado. */
function serie(id: string, descricao: string, categoria: string, valor: number, dia: number, de: string, ate: string, previstoEm?: string): Lancamento[] {
  const meses: string[] = [];
  for (let m = de; m <= ate; m = proximo(m)) meses.push(m);
  if (previstoEm) meses.push(previstoEm);
  return meses.map((m) => ({
    id: `${id}-${m}-${String(dia).padStart(2, '0')}`, tipo: 'saida', descricao, categoria, valor, data: `${m}-${String(dia).padStart(2, '0')}`, pago: m !== previstoEm, serie: id,
  }));
}
function proximo(mes: string) {
  const [a, m] = mes.split('-').map(Number);
  return m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, '0')}`;
}

export const LANCAMENTOS: Lancamento[] = [
  // as que se repetem todo mês
  ...serie('hospedagem', 'Hospedagem dos sistemas', 'Ferramentas e assinaturas', 89.9, 10, '2026-07', '2026-11', '2026-12'),
  ...serie('email', 'E-mail da equipe', 'Ferramentas e assinaturas', 56, 12, '2026-07', '2026-11', '2026-12'),
  ...serie('design', 'Ferramenta de design', 'Ferramentas e assinaturas', 75, 3, '2026-07', '2026-12'),
  ...serie('banco', 'Tarifa do banco', 'Estrutura', 29.9, 1, '2026-07', '2026-12'),
  ...serie('contador', 'Contador', 'Estrutura', 450, 15, '2026-09', '2026-11', '2026-12'),
  // julho: a abertura da empresa
  { id: 'aporte', tipo: 'entrada', descricao: 'Aporte dos sócios', categoria: 'Outras entradas', valor: 5000, data: '2026-07-05', pago: true },
  { id: 'abertura', tipo: 'saida', descricao: 'Abertura da empresa (CNPJ e alvará)', categoria: 'Estrutura', valor: 1200, data: '2026-07-02', pago: true },
  { id: 'dominio', tipo: 'saida', descricao: 'Domínio heptacore.com.br (um ano)', categoria: 'Ferramentas e assinaturas', valor: 40, data: '2026-07-20', pago: true },
  // agosto e setembro: as fotos e o primeiro projeto
  { id: 'fotos', tipo: 'saida', descricao: 'Fotos dos cofundadores', categoria: 'Marketing e anúncios', valor: 600, data: '2026-08-18', pago: true },
  { id: 'studio-lima', tipo: 'entrada', descricao: 'Site do Studio Lima', categoria: 'Projetos', valor: 3800, data: '2026-09-08', pago: true, cliente: 'Studio Lima' },
  // outubro a dezembro: os anúncios, o imposto e o freelancer
  { id: 'anuncios-out', tipo: 'saida', descricao: 'Anúncios no Instagram', categoria: 'Marketing e anúncios', valor: 600, data: '2026-10-06', pago: true },
  { id: 'das-out', tipo: 'saida', descricao: 'Imposto do mês (DAS)', categoria: 'Impostos', valor: 228, data: '2026-10-20', pago: true },
  { id: 'anuncios-nov', tipo: 'saida', descricao: 'Anúncios no Instagram', categoria: 'Marketing e anúncios', valor: 800, data: '2026-11-04', pago: true },
  { id: 'das-nov', tipo: 'saida', descricao: 'Imposto do mês (DAS)', categoria: 'Impostos', valor: 1022.4, data: '2026-11-20', pago: true },
  { id: 'freela', tipo: 'saida', descricao: 'Designer freelancer · ícones do sistema', categoria: 'Pessoas', valor: 1500, data: '2026-11-25', pago: true },
  { id: 'anuncios-dez', tipo: 'saida', descricao: 'Anúncios no Instagram', categoria: 'Marketing e anúncios', valor: 400, data: '2026-12-04', pago: true },
  { id: 'certificado', tipo: 'saida', descricao: 'Certificado digital da empresa', categoria: 'Estrutura', valor: 180, data: '2026-12-02', pago: false },
  { id: 'das-dez', tipo: 'saida', descricao: 'Imposto do mês (DAS)', categoria: 'Impostos', valor: 585.6, data: '2026-12-20', pago: false },
];
