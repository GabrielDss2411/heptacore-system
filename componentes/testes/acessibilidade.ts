// A conferência automática de acessibilidade (axe-core), usada no último critério de aceite de cada componente.
import axe from 'axe-core';

export async function semProblemasDeAcessibilidade(elemento: Element) {
  // O jsdom não calcula cores, então o contraste é conferido no manual, no navegador.
  const resultado = await axe.run(elemento, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
  const problemas = resultado.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`);
  return problemas;
}
