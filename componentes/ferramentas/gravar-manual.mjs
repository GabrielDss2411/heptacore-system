// Leva o manual gerado pelo Vite (.manual-gerado/index.html) para 3-design/componentes/design-system.html,
// ao lado do catálogo dos componentes, e apaga a pasta temporária. Roda no fim do `npm run manual:gerar`.
import { copyFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const aqui = join(import.meta.dirname, '..');
const destino = join(aqui, '..', '3-design', 'componentes', 'design-system.html');
copyFileSync(join(aqui, '.manual-gerado', 'index.html'), destino);
rmSync(join(aqui, '.manual-gerado'), { recursive: true, force: true });
console.log('Manual gravado em 3-design/componentes/design-system.html');
