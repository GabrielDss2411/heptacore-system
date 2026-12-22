import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import type { Etapa } from '../dados/tipos';
import { useLeads, type TipoDeJanela } from './ProvedorDosLeads';

// Os estados pelo endereço que o quadro dos fluxos usa para mostrar cada estado como uma tela, os mesmos do protótipo:
// ?gaveta=id, ?mover=marcado|perdido&lead=id (com &verificar=1) e ?movido=id&para=etapa; nos diagnósticos, ?feito=id,
// ?faltou=id, ?confirmou=id e ?remarcar=id; nas propostas, ?registrar=id (os dois com &verificar=1); no funil e na lista,
// ?novo=1 abre o cadastro (fluxo 10), com &empresa= e &whatsapp= já preenchidos e &verificar=1. Rodam uma vez, ao abrir a tela.
export function useEstadosDoEndereco() {
  const [busca] = useSearchParams();
  const { lead, mover, perder, abrirGaveta, abrirJanela, confirmar, faltou, abrirNovo, cadastrar } = useLeads();
  const feito = useRef(false);
  useEffect(() => {
    if (feito.current) return;
    feito.current = true;
    const movido = busca.get('movido');
    const para = busca.get('para');
    if (movido && lead(movido) && para) {
      if (para === 'perdido') perder(movido, 'Preço', 'Vai rever o orçamento em março.', true);
      else if (para === 'marcado')
        mover(movido, 'marcado', {
          diagnostico: { data: '2026-12-09', hora: '14:00', closer: 'Gabriel' },
          nota: {
            texto:
              'Eduardo (sócio) e a coordenadora do fiscal.\nO problema: "Os documentos dos clientes chegam por e-mail, WhatsApp e pen drive, e a equipe perde dois dias por mês procurando."\nUsa hoje: pastas no Google Drive.\nMomento: quer resolver antes do fechamento do ano.',
          } as never,
        }, true);
      else mover(movido, para as Etapa, {}, true);
    }
    const de = (chave: string) => { const id = busca.get(chave); return id && lead(id) ? id : null; };
    const feitoId = de('feito'), faltouId = de('faltou'), confirmouId = de('confirmou');
    if (feitoId) mover(feitoId, 'feito', {}, true);
    if (faltouId) faltou(faltouId, true);
    if (confirmouId) confirmar(confirmouId, true);
    const remarcarId = de('remarcar'), registrarId = de('registrar');
    if (remarcarId) abrirJanela('remarcar', remarcarId, !!busca.get('verificar'));
    if (registrarId) abrirJanela('proposta', registrarId, !!busca.get('verificar'));
    if (busca.get('novo')) {
      const inicio = Object.fromEntries(['empresa', 'contato', 'whatsapp', 'email', 'origem'].filter((k) => busca.get(k)).map((k) => [k, busca.get(k)!]));
      abrirNovo(inicio, !!busca.get('verificar'));
    }
    // ?cadastrado=1: o lead de exemplo já cadastrado, para o quadro mostrar a lista e o funil depois do cadastro
    if (busca.get('cadastrado'))
      cadastrar({ empresa: 'Padaria Pão Dourado', contato: 'Marcos Lima', cargo: 'Sócio', whatsapp: '(19) 98123-4567', email: '', setor: 'Loja, restaurante ou comércio',
        equipe: '6 a 20', cidade: 'Campinas, SP', origem: 'Indicação', dono: 'Victor', etapa: 'frio', nota: 'Indicado pela Clínica Renova.',
        triagem: { entrada: 'dor', dor: 'whatsapp', conte: 'Perde pedido de encomenda no WhatsApp no fim de semana, quando ninguém responde.', decisor: 'eu', momento: 'agora', investimento: 'descobrir', tentou: '' } }, true);
    const gaveta = busca.get('gaveta');
    if (gaveta && lead(gaveta)) abrirGaveta(gaveta);
    const tipo = busca.get('mover') as TipoDeJanela | null;
    const id = busca.get('lead');
    if (tipo && id && lead(id)) abrirJanela(tipo, id, !!busca.get('verificar'));
  }, []);
}
