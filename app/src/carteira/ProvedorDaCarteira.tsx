import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Outlet } from 'react-router';
import { useAvisar } from '../casca/AvisoFlutuante';
import { Carregando } from '../casca/Carregando';
import { useSessao } from '../casca/Sessao';
import { RELACIONAMENTO } from '../dados/relacionamento';
import * as servidor from '../servidor/carteira';
import type { DadosDaCarteira } from '../servidor/carteira';
import type { Cliente, Contrato, Material, Projeto, Relacionamento, Sinal } from '../dados/tipos';
import { prontasDe } from './mensagens';
import { ETAPAS_HEPTA, FASES, HOJE_ISO, NIVEIS, SINAIS, abertas, primeiroNome, saude } from './regras';
import { reais } from '../leads/regras';

// A carteira: os clientes, os projetos, os contratos e o relacionamento de cada cliente (os documentos, os e-mails e as
// mensagens), com o que se faz com eles. Um provedor só para os Clientes, a página do cliente, os Projetos e os Contratos:
// o projeto avançado numa tela já aparece avançado na outra.
// Os dados vêm do Supabase (src/servidor/carteira.ts). Cada ação muda a tela na hora e grava no banco em seguida; se o
// banco recusar, o aviso diz e a carteira volta ao que está gravado. O relacionamento (os documentos, os e-mails e as
// mensagens) ainda não está no banco: ele vem dos dados de exemplo e vale até recarregar a página.

type ValorDaCarteira = {
  clientes: Cliente[];
  /** Os projetos dos clientes (fluxos 8 e 12). */
  projetos: Projeto[];
  /** Os projetos internos da HeptaCore (Operações › Projetos, fluxo 12). */
  internos: Projeto[];
  /** As áreas do sistema de um projeto (RN-13.05). */
  areas: (projeto: string) => string[];
  /** Os materiais de treinamento de um projeto, do mais novo para o mais antigo (RN-13.06). */
  treinamentos: (projeto: string) => Material[];
  adicionarMaterial: (projeto: string, m: Omit<Material, 'id' | 'data'>) => void;
  contratos: Contrato[];
  relacionamento: (id: string) => Relacionamento;
  mudarSinal: (id: string, sinal: keyof Cliente['saude'], nivel: Sinal, quieto?: boolean) => void;
  mudarFase: (id: string, fase: Cliente['fase']) => void;
  marcarEnviada: (id: string, codigo: string, quieto?: boolean) => void;
  anexar: (id: string, nome: string, quieto?: boolean) => void;
  avancarProjeto: (id: string, quieto?: boolean) => void;
  clienteRespondeu: (id: string) => void;
  assinar: (id: string, quieto?: boolean) => void;
  pagar: (id: string, parcela: number, quieto?: boolean) => void;
  lembrarAssinatura: (id: string) => void;
};

const Contexto = createContext<ValorDaCarteira | null>(null);
const copia = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const VAZIO: Relacionamento = { email: '', telefone: '', equipe: '', documentos: [], emails: [], mensagens: [] };
const agora = (texto: string) => ({ quando: 'Hoje, agora', texto });

export function ProvedorDaCarteira({ children }: { children?: ReactNode }) {
  const avisar = useAvisar();
  const { sessao } = useSessao();
  const quem = sessao?.nome ?? 'Equipe';
  const [dados, setDados] = useState<DadosDaCarteira | null>(null);
  const [falhou, setFalhou] = useState(false);
  const montado = useRef(true);
  // sem await: o servidor falso dos testes responde na mesma hora, e a tela já abre com os dados
  const carregar = useCallback(() => {
    setFalhou(false);
    servidor.lerCarteira().then(
      (d) => { if (montado.current) setDados(d); },
      (e) => { console.error(e); if (montado.current) setFalhou(true); },
    );
  }, []);
  useEffect(() => {
    montado.current = true;
    carregar();
    return () => { montado.current = false; };
  }, [carregar]);
  /** Grava no banco o que a tela já mostra; se o banco recusar, avisa e volta ao que está gravado. */
  const salvar = (gravando: Promise<void>) =>
    gravando.then(undefined, (e) => {
      console.error(e);
      avisar('Não deu para salvar no sistema. A tela voltou ao que está gravado.');
      carregar();
    });

  const mudarLista = <K extends 'clientes' | 'projetos' | 'contratos'>(chave: K) => (f: (l: DadosDaCarteira[K]) => DadosDaCarteira[K]) =>
    setDados((d) => (d ? { ...d, [chave]: f(d[chave]) } : d));
  const setClientes = mudarLista('clientes');
  const setProjetos = mudarLista('projetos');
  const setContratos = mudarLista('contratos');
  const clientes = dados?.clientes ?? [];
  // os projetos dos clientes e os internos numa lista só, para o avanço de etapa valer para os dois
  const todosProjetos = dados?.projetos ?? [];
  const projetos = todosProjetos.filter((x) => !x.interno);
  const internos = todosProjetos.filter((x) => x.interno);
  const materiais = dados?.materiais ?? {};
  const areasDe = dados?.areas;
  const areas = useCallback((id: string) => areasDe?.[id] ?? [], [areasDe]);
  const treinamentos = useCallback((id: string) => [...(materiais[id] ?? [])].sort((a, b) => b.data.localeCompare(a.data)), [materiais]);
  const contratos = dados?.contratos ?? [];
  const [rel, setRel] = useState<Record<string, Relacionamento>>(() => copia(RELACIONAMENTO));
  const relacionamento = useCallback((id: string) => rel[id] ?? VAZIO, [rel]);

  // muda um item só da lista, com uma cópia do histórico, e devolve a lista nova
  function mudarNa<T extends { id: string; historico: { quando: string; texto: string }[] }>(lista: T[], id: string, f: (x: T) => void) {
    return lista.map((x) => {
      if (x.id !== id) return x;
      const novo = { ...x, historico: [...x.historico] };
      f(novo);
      return novo;
    });
  }

  const mudarSinal: ValorDaCarteira['mudarSinal'] = (id, sinal, nivel, quieto) => {
    const c = clientes.find((x) => x.id === id);
    if (!c) return;
    const novo = { ...c, saude: { ...c.saude, [sinal]: nivel } };
    const texto = `Saúde: ${SINAIS[sinal][0].toLowerCase()} no ${NIVEIS[nivel].toLowerCase()} (${SINAIS[sinal][1][nivel].toLowerCase()}) · ${quem}`;
    const antes = saude(c).ligar, depois = saude(novo);
    setClientes((l) => mudarNa(l, id, (x) => {
      x.saude = novo.saude;
      x.historico.unshift(agora(texto));
    }));
    salvar(servidor.mudarSaude(id, sinal, nivel, texto));
    avisar(depois.ligar && !antes ? `${c.empresa} agora pede uma ligação esta semana.` : `A saúde da ${c.empresa} foi atualizada: ${depois.nome.toLowerCase()}.`, quieto);
  };

  const mudarFase: ValorDaCarteira['mudarFase'] = (id, fase) => {
    const c = clientes.find((x) => x.id === id);
    if (!c) return;
    const texto = `Foi para ${FASES[fase]} · ${quem}`;
    setClientes((l) => mudarNa(l, id, (x) => { x.fase = fase; x.historico.unshift(agora(texto)); }));
    salvar(servidor.mudarFase(id, fase, texto));
    avisar(`${c.empresa} foi para ${FASES[fase]}.`);
  };

  const marcarEnviada: ValorDaCarteira['marcarEnviada'] = (id, codigo, quieto) => {
    const c = clientes.find((x) => x.id === id);
    if (!c) return;
    const m = prontasDe(c, relacionamento(id), projetos).find((x) => x.codigo === codigo);
    if (!m) return;
    setRel((r) => {
      const atual = r[id] ?? VAZIO;
      return { ...r, [id]: { ...atual, mensagens: [{ codigo, nome: m.nome, data: HOJE_ISO, hora: '10:30', quem, texto: m.texto }, ...atual.mensagens] } };
    });
    avisar(`${codigo} registrada nas enviadas para ${primeiroNome(c.contato)}.`, quieto);
  };

  const anexar: ValorDaCarteira['anexar'] = (id, nome, quieto) => {
    const c = clientes.find((x) => x.id === id);
    if (!c) return;
    setRel((r) => {
      const atual = r[id] ?? VAZIO;
      return { ...r, [id]: { ...atual, documentos: [{ nome, tipo: 'Anexo', etapa: FASES[c.fase], data: HOJE_ISO, quem }, ...atual.documentos] } };
    });
    avisar(`${nome} foi anexado aos documentos da ${c.empresa}.`, quieto);
  };

  const adicionarMaterial: ValorDaCarteira['adicionarMaterial'] = (projeto, m) => {
    setDados((d) => (d ? { ...d, materiais: { ...d.materiais, [projeto]: [{ ...m, id: `${projeto}-${Date.now()}`, data: HOJE_ISO }, ...(d.materiais[projeto] ?? [])] } } : d));
    salvar(servidor.adicionarMaterial(projeto, m));
    avisar(`${m.titulo} entrou nos treinamentos. O cliente já vê no portal.`);
  };

  const avancarProjeto: ValorDaCarteira['avancarProjeto'] = (id, quieto) => {
    const x = todosProjetos.find((p) => p.id === id);
    if (!x || x.fase >= 5) return;
    const fase = x.fase + 1;
    const nome = x.resp.nome || quem;
    const texto = fase >= 5 ? `No ar. Foi para Acompanhamento · ${nome}` : `Foi para ${ETAPAS_HEPTA[fase][0]} · ${nome}`;
    setProjetos((l) => mudarNa(l, id, (p) => {
      p.fase = fase;
      p.espera = null;
      if (fase >= 5) p.noAr = HOJE_ISO;
      p.historico.unshift(agora(texto));
    }));
    salvar(servidor.avancarProjeto(id, texto));
    avisar(fase >= 5 ? `${x.nome} está no ar. Agora é medir o resultado com o cliente.` : `${x.nome} foi para ${ETAPAS_HEPTA[fase][0]}.`, quieto);
  };

  const clienteRespondeu: ValorDaCarteira['clienteRespondeu'] = (id) => {
    const x = todosProjetos.find((p) => p.id === id);
    if (!x) return;
    const texto = `O cliente respondeu. O projeto segue em ${ETAPAS_HEPTA[x.fase][0]} · ${x.resp.nome || quem}`;
    setProjetos((l) => mudarNa(l, id, (p) => { p.espera = null; p.historico.unshift(agora(texto)); }));
    salvar(servidor.clienteRespondeu(id, texto));
    avisar(`${x.nome} voltou a andar.`);
  };

  const assinar: ValorDaCarteira['assinar'] = (id, quieto) => {
    const k = contratos.find((c) => c.id === id);
    if (!k || k.estado !== 'assinatura') return;
    const texto = `Contrato assinado. A entrada vence hoje · ${k.resp.nome || quem}`;
    setContratos((l) => mudarNa(l, id, (c) => {
      c.estado = 'vigente';
      c.assinado = HOJE_ISO;
      c.parcelas = c.parcelas.map((p, i) => (i === 0 ? { ...p, vence: HOJE_ISO } : p));
      c.historico.unshift(agora(texto));
    }));
    salvar(servidor.assinar(k.numero, texto));
    avisar(`${k.empresa} assinou. A entrada de ${reais(k.parcelas[0].valor)} vence hoje, e o CS assume o cliente.`, quieto);
  };

  const pagar: ValorDaCarteira['pagar'] = (id, i, quieto) => {
    const k = contratos.find((c) => c.id === id);
    const x = k?.parcelas[i];
    if (!k || !x || x.paga) return;
    const texto = `${x.nome} paga: ${reais(x.valor)} · ${k.resp.nome || quem}`;
    setContratos((l) => mudarNa(l, id, (c) => {
      c.parcelas = c.parcelas.map((p, j) => (j === i ? { ...p, paga: HOJE_ISO, vence: p.vence ?? HOJE_ISO } : p));
      c.historico.unshift(agora(texto));
    }));
    salvar(servidor.pagar(k.numero, i, texto));
    avisar(abertas(k).length > 1 ? `${k.empresa}: ${x.nome.toLowerCase()} registrada.` : `${k.empresa} quitou o contrato.`, quieto);
  };

  const lembrarAssinatura: ValorDaCarteira['lembrarAssinatura'] = (id) => {
    const k = contratos.find((c) => c.id === id);
    if (!k) return;
    const texto = `Lembrete da assinatura pelo WhatsApp · ${k.resp.nome || quem}`;
    setContratos((l) => mudarNa(l, id, (c) => { c.historico.unshift(agora(texto)); }));
    salvar(servidor.anotarContrato(k.numero, texto));
    avisar(`Lembrete da assinatura enviado para ${k.contato}.`);
  };

  const valor: ValorDaCarteira = {
    clientes, projetos, internos, areas, treinamentos, adicionarMaterial, contratos, relacionamento,
    mudarSinal, mudarFase, marcarEnviada, anexar, avancarProjeto, clienteRespondeu, assinar, pagar, lembrarAssinatura,
  };
  if (!dados) return <Carregando falhou={falhou} aoTentar={carregar} oque="os dados" />;
  return <Contexto.Provider value={valor}>{children ?? <Outlet />}</Contexto.Provider>;
}

export function useCarteira() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useCarteira precisa do ProvedorDaCarteira');
  return valor;
}
