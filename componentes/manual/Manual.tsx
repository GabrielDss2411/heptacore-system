import { marked } from 'marked';
import { useEffect, useState } from 'react';
import logo from '../../marca/design-system/logo/logo-azul.svg';
import { componentes, pendentes, token, totalDoCatalogo, type Componente } from './dados';

marked.setOptions({ gfm: true });
const html = (md: string) => ({ __html: marked.parse(md, { async: false }) });
const doisDigitos = (n: number) => String(n).padStart(2, '0');

const criterios = componentes.reduce((soma, c) => soma + (c.secoes.find((s) => s.titulo === 'Critérios de aceite')?.corpo.match(/^\| CA-/gm)?.length ?? 0), 0);

const FUNDAMENTOS = [
  { id: 'como-usar', titulo: 'Como usar' },
  { id: 'cores', titulo: 'Cores' },
  { id: 'tipografia', titulo: 'Tipografia' },
  { id: 'espaco', titulo: 'Espaço, formas e movimento' },
];

export function Manual() {
  const [ativo, setAtivo] = useState('');
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && setAtivo(e.target.id)),
      { rootMargin: '-20% 0px -70% 0px' },
    );
    document.querySelectorAll('section.cap').forEach((s) => observador.observe(s));
    return () => observador.disconnect();
  }, []);

  const capitulos = [
    ...FUNDAMENTOS,
    ...componentes.map((c) => ({ id: c.nome, titulo: c.titulo })),
    { id: 'a-migrar', titulo: 'A migrar' },
  ];

  return (
    <div className="manual">
      <nav className="indice" aria-label="Capítulos do manual">
        <img src={logo} alt="HeptaCore" width={120} height={30} />
        <p className="rotulo">Design system do produto</p>
        <ol>
          {capitulos.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`} className={ativo === c.id ? 'ativo' : undefined}>{c.titulo}</a>
            </li>
          ))}
        </ol>
      </nav>

      <main>
        <header className="capa">
          <span className="etiqueta">Sistema e app · React e TypeScript</span>
          <h1>Os componentes do produto, com as regras de cada um</h1>
          <p>
            Cada componente funciona ao vivo aqui, com para que serve, quando usar, quando não usar e os critérios de aceite, que viram testes automáticos.
            As cores, as fontes e os espaços vêm do manual da marca.
          </p>
          <dl className="numeros">
            <div><dt>Componentes prontos</dt><dd>{componentes.length}</dd></div>
            <div><dt>Do catálogo dos protótipos</dt><dd>{totalDoCatalogo - pendentes.length} de {totalDoCatalogo}</dd></div>
            <div><dt>Critérios de aceite testados</dt><dd>{criterios}</dd></div>
          </dl>
        </header>

        <section className="cap" id="como-usar">
          <header><span className="etiqueta">01 · Como usar</span><h2>Procure antes de criar</h2>
            <p>A biblioteca fica em <code>sistema/componentes</code> e serve ao sistema e ao app. Uma tela nova usa o que já existe; um componente novo entra pela skill de componentes, com a documentação e os testes.</p>
          </header>
          <div className="codigo"><pre>{`import '@heptacore/componentes/src/estilos/base.css'; // uma vez, na raiz do app
import { Botao, CampoRotulado, Aviso } from '@heptacore/componentes';`}</pre></div>
          <div className="grade g2 regras">
            <div className="caixa"><h3>Sempre</h3><ul>
              <li>Os tokens da marca (<code>var(--cor-destaque)</code>), nunca um valor solto.</li>
              <li>Um botão principal por tela.</li>
              <li>O rótulo visível em todo campo de formulário.</li>
              <li>A documentação e os testes junto do componente, na mesma tarefa.</li>
            </ul></div>
            <div className="caixa"><h3>Nunca</h3><ul>
              <li>Copiar o CSS de um componente para dentro de uma tela.</li>
              <li>Criar um componente parecido com um que já existe: mude o que existe, com uma prop nova.</li>
              <li>Uma cor fora da paleta, emoji no lugar de ícone ou o círculo no avatar.</li>
              <li>A informação só na cor, sem o texto.</li>
            </ul></div>
          </div>
        </section>

        <section className="cap" id="cores">
          <header><span className="etiqueta">02 · Cores</span><h2>Os papéis, e não a escala</h2>
            <p>Os componentes usam os papéis (<code>--cor-destaque</code>, <code>--cor-borda</code>). A escala existe para criar os papéis. Os valores vêm do <code>marca/design-system/tokens.css</code>.</p>
          </header>
          <h3>Azul da marca</h3>
          <Escala tokens={token('--azul-')} />
          <h3>Neutros</h3>
          <Escala tokens={token('--neutro-')} />
          <h3>Os papéis</h3>
          <div className="grade g3">
            {token('--cor-').map((t) => (
              <div className="papel" key={t.nome}>
                <span className="papel__cor" style={{ background: `var(${t.nome})` }} />
                <div><code>{t.nome}</code><p>{t.nota || t.valor}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section className="cap" id="tipografia">
          <header><span className="etiqueta">03 · Tipografia</span><h2>Space Grotesk e Space Mono</h2>
            <p>A mesma família nos títulos e nos textos; a mono nos rótulos em caixa alta e nos dados. No produto, os textos ficam entre 13 e 16px, e os títulos das telas em 32px.</p>
          </header>
          <div className="tipos">
            {token('--t-').map((t) => (
              <div className="tipo" key={t.nome}>
                <code>{t.nome} · {t.valor}</code>
                <span style={{ fontSize: `var(${t.nome})`, fontWeight: t.nome.includes('h') ? 600 : 400 }}>Achar qualquer lead em segundos</span>
              </div>
            ))}
          </div>
        </section>

        <section className="cap" id="espaco">
          <header><span className="etiqueta">04 · Espaço, formas e movimento</span><h2>A escala de 8px</h2>
            <p>Todo espaço sai da escala de 8px, com os meios-passos de 2, 4, 6 e 12px para os detalhes. Os cantos são quase retos (4px), como as peças do H do logo.</p>
          </header>
          <div className="espacos">
            {token('--e-').map((t) => (
              <div className="espaco" key={t.nome}><code>{t.nome} · {t.valor}</code><span style={{ width: `var(${t.nome})` }} /></div>
            ))}
          </div>
          <h3>Formas e movimento</h3>
          <div className="grade g3">
            {[...token('--raio'), ...token('--sombra'), ...token('--duracao'), ...token('--ease')].map((t) => (
              <div className="caixa token" key={t.nome}><code>{t.nome}</code><p>{t.valor}</p>{t.nota && <p className="legenda">{t.nota}</p>}</div>
            ))}
          </div>
        </section>

        {componentes.map((c, i) => (
          <SecaoDoComponente key={c.nome} componente={c} numero={FUNDAMENTOS.length + i + 1} />
        ))}

        <section className="cap" id="a-migrar">
          <header><span className="etiqueta">{doisDigitos(FUNDAMENTOS.length + componentes.length + 1)} · A migrar</span><h2>O que ainda está só no protótipo</h2>
            <p>Os componentes do catálogo dos protótipos (<code>3-design/componentes/componentes.md</code>) que ainda não estão em React. A lista diminui sozinha a cada componente migrado.</p>
          </header>
          <div className="tabela"><table>
            <thead><tr><th>No protótipo</th><th>O que é</th><th>Nome no React</th></tr></thead>
            <tbody>{pendentes.map((p) => (
              <tr key={p.nome}><td><code>{p.nome}</code></td><td>{p.descricao}</td><td><code>{p.react}</code></td></tr>
            ))}</tbody>
          </table></div>
        </section>
      </main>
    </div>
  );
}

function Escala({ tokens }: { tokens: ReturnType<typeof token> }) {
  return (
    <div className="escala">
      {tokens.map((t) => (
        <div key={t.nome} className="escala__item">
          <span style={{ background: `var(${t.nome})` }} />
          <code>{t.nome.split('-').at(-1)}</code>
          <code>{t.valor}</code>
        </div>
      ))}
    </div>
  );
}

const LADO_A_LADO = ['Quando usar', 'Quando não usar'];

function SecaoDoComponente({ componente: c, numero }: { componente: Componente; numero: number }) {
  const secoes = c.secoes.filter((s) => !LADO_A_LADO.includes(s.titulo));
  const usar = c.secoes.find((s) => s.titulo === 'Quando usar');
  const naoUsar = c.secoes.find((s) => s.titulo === 'Quando não usar');
  const [primeira, ...demais] = secoes;
  return (
    <section className="cap" id={c.nome}>
      <header>
        <span className="etiqueta">{doisDigitos(numero)} · {c.categoria} · {c.situacao}</span>
        <h2>{c.titulo} <code className="nome">{`<${c.nome} />`}</code></h2>
        <div className="resumo" dangerouslySetInnerHTML={html(c.resumo)} />
      </header>

      {c.exemplos.map((e) => (
        <figure className="exemplo" key={e.titulo}>
          <figcaption><b>{e.titulo}</b>{e.descricao && ` · ${e.descricao}`}</figcaption>
          <div className="palco"><e.Exemplo /></div>
          <Codigo texto={e.codigo} />
        </figure>
      ))}

      {primeira && <Bloco secao={primeira} />}
      {(usar || naoUsar) && (
        <div className="grade g2 regras">
          {usar && <div className="caixa usar"><h3>Quando usar</h3><div dangerouslySetInnerHTML={html(usar.corpo)} /></div>}
          {naoUsar && <div className="caixa nao-usar"><h3>Quando não usar</h3><div dangerouslySetInnerHTML={html(naoUsar.corpo)} /></div>}
        </div>
      )}
      {demais.map((s) => <Bloco key={s.titulo} secao={s} />)}
      <p className="legenda">Origem: {c.origem}. Atualizado em {c.atualizado}. A fonte desta página é o <code>src/componentes/{c.nome}/{c.nome}.md</code>.</p>
    </section>
  );
}

function Bloco({ secao }: { secao: { titulo: string; corpo: string } }) {
  return (
    <div className="bloco">
      <h3>{secao.titulo}</h3>
      <div className="md" dangerouslySetInnerHTML={html(secao.corpo)} />
    </div>
  );
}

function Codigo({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1600);
    } catch {
      /* sem permissão para copiar: o código continua à mostra para selecionar */
    }
  };
  return (
    <div className="codigo">
      <pre>{texto}</pre>
      <button type="button" className={copiado ? 'copiar ok' : 'copiar'} onClick={copiar}>{copiado ? 'Copiado' : 'Copiar'}</button>
    </div>
  );
}
