import { Icone, type NomeDoIcone } from '@heptacore/componentes';
import type { Material } from '../dados/tipos';
import { dataCurta, dataDe } from '../leads/regras';

// Os materiais de treinamento de um projeto (13.4.1 e 14.3.1): o tipo com o ícone, o título, a duração ou as páginas, a
// data e "Assistir" ou "Abrir", numa aba nova (RT-13.02).

export const TIPOS_DE_MATERIAL: Record<Material['tipo'], { nome: string; icone: NomeDoIcone; acao: string }> = {
  video: { nome: 'Vídeo', icone: 'play', acao: 'Assistir' },
  manual: { nome: 'Manual', icone: 'documento', acao: 'Abrir' },
  documento: { nome: 'Documento', icone: 'documento', acao: 'Abrir' },
};

export function ListaDeMateriais({ materiais }: { materiais: Material[] }) {
  return (
    <ul className="materiais">
      {materiais.map((m) => {
        const t = TIPOS_DE_MATERIAL[m.tipo];
        return (
          <li key={m.id} className="materiais__item">
            <span className="materiais__icone" aria-hidden="true"><Icone nome={t.icone} /></span>
            <span className="materiais__texto">
              <strong>{m.titulo}</strong>
              <span>{t.nome} · {m.duracao} · {dataCurta(dataDe(m.data))}</span>
            </span>
            <a className="tabela__link" href={m.link} target="_blank" rel="noopener">
              {t.acao}<Icone nome="abrir-fora" /><span className="visualmente-escondido"> {m.titulo}, numa aba nova</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
