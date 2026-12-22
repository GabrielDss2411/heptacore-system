# O sistema da HeptaCore em React

O sistema web interno da equipe, em React 19 e TypeScript, com o Vite e o React Router. Ele usa a biblioteca de componentes da pasta ao lado (`../componentes`) e nasce da migração das telas do protótipo em HTML (`../4-prototipo/sistema/telas/`), com o mesmo visual e o mesmo comportamento (decisão do usuário em 11/12/2026).

## Para começar

Na primeira vez, nesta pasta e na da biblioteca:

```
npm install
cd ../componentes && npm install
```

Como na biblioteca, as dependências (`node_modules/`) ficam fora do Git, porque o Vite e o TypeScript instalam programas diferentes no Windows, no Mac e no Linux.

## Os comandos

| Comando | O que faz |
|---|---|
| `npm run abrir` | Abre o sistema ao vivo no navegador (http://localhost:5180), e ele muda a cada arquivo salvo |
| `npm run testar` | Roda os testes: os critérios de aceite dos fluxos (`2-especificacao/flows/`) |
| `npm run tipos` | Confere os tipos do TypeScript |
| `npm run gerar` | Grava o sistema pronto para publicar em `dist/` |
| `npm run conferir` | Os tipos, os testes e o build. Rode antes de cada commit |
| `npm run dados` | Gera os dados do app (`src/dados/*.ts`) a partir dos dados do protótipo |

## A pasta

```
app/
├── src/
│   ├── main.tsx          a entrada: a sessão e as rotas
│   ├── rotas.tsx         uma rota por tela do protótipo
│   ├── casca/            o que é de todas as telas: a estrutura com o menu, a entrada (login), a sessão, o aviso flutuante, as abas, o diálogo, o mosaico
│   ├── servidor/         a conexão com o Supabase: o login, a carteira e o suporte
│   ├── leads/            os leads: as regras, o provedor com as ações, a gaveta do lead e as janelas
│   ├── carteira/         os clientes, os projetos e os contratos: as regras, o provedor, a ficha e as partes repetidas
│   ├── telas/            uma pasta por fluxo, com o número do fluxo (01-login/, 02-inicio/...), igual ao protótipo
│   ├── dados/            os tipos (tipos.ts) e os dados fictícios, gerados do protótipo
│   └── estilos/app.css   a base da biblioteca e, por enquanto, o sistema.css do protótipo
├── testes/               a preparação dos testes e o abrir(), que abre o app num endereço
└── ferramentas/dados.mjs gera os dados a partir do protótipo
```

## Como a migração funciona

- **Uma rota por tela.** Cada tela do protótipo vira uma rota (`01-login/login.html` vira `/entrar`; `02-inicio/inicio.html`, `/`; `07-clientes/cliente.html?id=alvo`, `/clientes/alvo`). Os estados que o protótipo lia do endereço (`?erro=`, `?aba=`, `?gaveta=`, `?estado=vazio`) continuam no endereço, para o mesmo link mostrar o mesmo estado no protótipo e no app.
- **O mesmo visual desde o primeiro dia.** O app importa o `sistema.css` do protótipo e usa as mesmas classes nas telas. O componente que já está na biblioteca (o botão, o campo com rótulo, o aviso, o selo, o avatar) entra pela biblioteca. Cada componente que vai para a biblioteca, pela `kit/skills/componentes.md`, sai do `sistema.css`; quando ele ficar vazio, a linha do `app.css` sai.
- **Os dados atrás de uma camada.** Os dados fictícios do protótipo viram TypeScript com tipos (`src/dados/tipos.ts`), gerados pelo `npm run dados`. Quando o backend chegar, a API devolve os mesmos tipos e as telas não mudam.
- **Os testes são os critérios de aceite.** Cada tela tem um teste por critério do fluxo (`CA-1.02`, `CA-3.04`...), pela Testing Library, procurando como o leitor de tela procura.
- **As 14 telas do protótipo já estão no app** (11/12/2026), e o Novo lead (fluxo 10) entrou direto no app (12/12/2026): o login e a senha, o Início, o Funil, os Leads, os Diagnósticos, as Propostas, os Clientes e a página do cliente, os Projetos e os Contratos.
- **Desde 12/12/2026, as telas novas nascem aqui**, sem a tela em HTML do protótipo (decisão do usuário): o fluxo documentado em `../2-especificacao/flows/`, a tela em `src/telas/<nº>-<fluxo>/`, um teste por critério de aceite e o quadro dos fluxos pela rota (`rota:` no `../3-design/quadro/fluxos.js`). O primeiro é o fluxo 10, o Novo lead (`src/leads/GavetaNovoLead.tsx`).
- **Os dados vivem em dois provedores:** os leads (`src/leads/`, para o funil, a lista, os diagnósticos e as propostas, com a gaveta e as janelas) e a carteira (`src/carteira/`, para os clientes, os projetos e os contratos, com a ficha). O que muda numa tela já aparece mudado na outra.

## O login pelo Supabase (desde 19/12/2026)

- O login, a saída e a senha nova usam o Supabase Auth, por `src/servidor/acesso.ts`. O nome, o papel e a empresa vêm da tabela `perfis`. As telas de dentro só abrem com login (`src/casca/SoComLogin.tsx`).
- O app precisa do `VITE_SUPABASE_URL` e do `VITE_SUPABASE_PUBLISHABLE_KEY`, no `app/.env.local` de cada computador e nas variáveis do projeto publicado. Sem elas, o login mostra "Não deu para conectar" e o console diz o que falta.
- Os testes usam um servidor falso (`testes/servidor-falso.ts`) e nunca falam com o Supabase de verdade.
- As contas e os convites: `../supabase/LEIA-ME.md`.

## Os dados do banco (desde 22/12/2026)

- Os clientes, os projetos (com as áreas e os treinamentos), os contratos com as parcelas, o portal do cliente e os tickets do suporte vêm do Supabase, por `src/servidor/carteira.ts` e `src/servidor/suporte.ts`. Os provedores (`src/carteira/ProvedorDaCarteira.tsx` e `src/suporte/ProvedorDoSuporte.tsx`) carregam os dados depois do login e mostram "Carregando…" ou o aviso com "Tentar de novo" (`src/casca/Carregando.tsx`).
- Cada ação (avançar o projeto, assinar, pagar uma parcela, mudar a saúde) aparece na tela na hora e é gravada em seguida. Se o banco recusar, o aviso diz, e a tela volta ao que está gravado. O ticket novo espera a resposta do banco: sem ela, a gaveta continua aberta com o que o cliente preencheu.
- O cliente lê só a própria empresa (as regras do banco). As fotos do ticket vão para o armazenamento privado e aparecem por um endereço que vale uma hora.
- A carteira, o suporte e o Financeiro usam o dia de hoje em Brasília (`HOJE_ISO` em `src/carteira/regras.ts`). Os leads continuam em 05/12/2026, o dia dos dados de exemplo.
- Os testes trocam os dois arquivos do servidor por `testes/servidor-falso-carteira.ts` e `testes/servidor-falso-suporte.ts`, com os dados de exemplo de `src/dados/`, e fixam o dia em 05/12/2026 (`testes/preparar.ts`). Os testes de `src/servidor/*.test.tsx` conferem a leitura e as ações com um Supabase simulado.

## O que ainda é do protótipo

- Os leads e o funil (com os diagnósticos e as propostas), o Financeiro e o relacionamento do cliente (os documentos, os e-mails e as mensagens) ainda usam os dados de exemplo de `src/dados/`: o que muda neles vale até recarregar a página.

- O mosaico da marca roda pelo script da marca, cada vez que um painel aparece. O pedido para a marca: exportar uma função que monta um elemento só.
- Os documentos do repositório comercial (o contrato, a proposta, os e-mails) abrem pelo Vite no computador (`src/casca/comercial.ts`); na stack, eles vêm do armazenamento.
- Os componentes da casca (as abas, o diálogo, a gaveta, a janela) e as classes do `sistema.css` vão para a biblioteca, um por vez, pela `kit/skills/componentes.md`. Enquanto isso, as classes do protótipo que mudam um componente da biblioteca ganham um nível a mais no `app.css`.
