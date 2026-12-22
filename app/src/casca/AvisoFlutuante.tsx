import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { Icone } from '@heptacore/componentes';

// O aviso flutuante (componente "aviso-flutuante" do sistema.css): a confirmação curta de uma ação ("Lead movido para
// Qualificado") ou o aviso de uma área que ainda não tem página. Some sozinho em 4 segundos. ?aviso=em-breve mostra o
// aviso fixo, como no protótipo.
/** Uma ação no aviso, como o "Desfazer" de quem apagou um lançamento (RN-11.12). */
export type AcaoDoAviso = { texto: string; fazer: () => void };
type Avisar = (texto: string, fixo?: boolean, acao?: AcaoDoAviso) => void;
const Contexto = createContext<Avisar>(() => {});
export const EM_BREVE = 'Esta área chega com os próximos fluxos.';

export function ProvedorDoAviso({ children }: { children: ReactNode }) {
  const [busca] = useSearchParams();
  const [texto, setTexto] = useState('');
  const [visivel, setVisivel] = useState(false);
  const [acao, setAcao] = useState<AcaoDoAviso | undefined>();
  const tempo = useRef<ReturnType<typeof setTimeout>>(undefined);

  const avisar = useCallback<Avisar>((t, fixo, a) => {
    setTexto(t);
    setAcao(a);
    requestAnimationFrame(() => setVisivel(true));
    clearTimeout(tempo.current);
    // com uma ação, o aviso fica 5 segundos, o tempo de desfazer
    if (!fixo) tempo.current = setTimeout(() => setVisivel(false), a ? 5000 : 4000);
  }, []);

  useEffect(() => {
    if (busca.get('aviso') === 'em-breve') avisar(EM_BREVE, true);
  }, []);

  return (
    <Contexto.Provider value={avisar}>
      {children}
      {texto && (
        <div className={'aviso-flutuante' + (visivel ? ' visivel' : '')} role="status">
          <Icone nome="informacao" />
          <span>{texto}</span>
          {acao && (
            <button type="button" className="aviso-flutuante__acao" onClick={() => { acao.fazer(); setVisivel(false); }}>{acao.texto}</button>
          )}
        </div>
      )}
    </Contexto.Provider>
  );
}

export const useAvisar = () => useContext(Contexto);
