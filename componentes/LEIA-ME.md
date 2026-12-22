# A biblioteca de componentes da HeptaCore

Os componentes do sistema e do app, em React 19 e TypeScript, com o manual do design system do produto. A instrução de como criar e migrar um componente fica em `../kit/skills/componentes.md`.

## Para começar

Na primeira vez, nesta pasta:

```
npm install
```

As dependências (`node_modules/`) ficam fora do Git, ao contrário das ferramentas do kit, porque o Vite e o TypeScript instalam programas diferentes no Windows, no Mac e no Linux: a pasta instalada num computador não roda no outro. O `package-lock.json` guarda as versões exatas, então o `npm install` instala tudo igual em qualquer computador.

## Os comandos

| Comando | O que faz |
|---|---|
| `npm run manual` | Abre o manual ao vivo no navegador, e ele muda a cada arquivo salvo |
| `npm run testar` | Roda os testes (os critérios de aceite de cada componente) |
| `npm run tipos` | Confere os tipos do TypeScript |
| `npm run conferir` | Os tipos, os testes e o manual refeito em `../3-design/componentes/design-system.html`. Rode antes de cada commit |

## A pasta

```
componentes/
├── src/
│   ├── componentes/<Nome>/   um componente por pasta:
│   │   ├── <Nome>.tsx            o componente
│   │   ├── <Nome>.module.css     o visual, com os tokens
│   │   ├── <Nome>.md             as regras: para que serve, quando usar e não usar, o contexto e os critérios de aceite
│   │   ├── <Nome>.exemplos.tsx   o que aparece no manual
│   │   └── <Nome>.test.tsx       um teste por critério de aceite
│   ├── estilos/              a base (as fontes e os tokens da marca) e os tokens do produto
│   ├── icones/               os ícones do Heroicons
│   └── index.ts              o que a biblioteca exporta
├── manual/                   o manual do design system (lê os .md, os exemplos e os tokens)
├── testes/                   a preparação dos testes e a conferência de acessibilidade
└── ferramentas/              grava o manual em 3-design/componentes/design-system.html
```

## Como usar num projeto

```tsx
import '@heptacore/componentes/src/estilos/base.css'; // uma vez, na raiz
import { Botao, CampoRotulado, Aviso } from '@heptacore/componentes';
```
