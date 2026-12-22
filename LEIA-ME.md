# O sistema da HeptaCore

O sistema web interno da HeptaCore, em React, TypeScript e Vite, com os dados no Supabase. Este repositório tem só o sistema e o que ele usa para rodar. A fonte é o repositório `HeptaCore2026/sistema`, que também guarda a especificação, os protótipos e o kit.

## As pastas

| Pasta | O que tem |
|---|---|
| `app/` | o sistema: as telas, as regras, a conexão com o Supabase e os testes (o passo a passo fica no `app/LEIA-ME.md`) |
| `componentes/` | a biblioteca de componentes em React, que o app usa pelo nome `@heptacore/componentes` |
| `4-prototipo/sistema/estilos/sistema.css` | o CSS do protótipo, que o app ainda importa até cada componente ir para a biblioteca |
| `marca/` | só o que o app usa da marca: os tokens, as fontes, os logos e o mosaico |

## Para rodar

1. Instale as dependências nas duas pastas: `npm ci` em `componentes/` e em `app/`.
2. Crie o `app/.env.local` com o `VITE_SUPABASE_URL` e o `VITE_SUPABASE_PUBLISHABLE_KEY` do projeto do Supabase. O arquivo fica fora do Git.
3. Em `app/`: `npm run abrir` (o sistema em http://localhost:5180), `npm run conferir` (os tipos, os testes e o build) ou `npm run gerar` (o build em `app/dist/`).

Os documentos do repositório comercial (o contrato, a proposta e os e-mails) só abrem quando ele está clonado ao lado, no computador.
