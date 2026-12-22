---
nome: BotaoIcone
titulo: Botão de ícone
categoria: base
situacao: pronto
origem: sistema.css · botao-icone
atualizado: 07/12/2026
---

# Botão de ícone

O botão só com ícone, de 40px: fechar a gaveta, recolher o menu, sair.

## Para que serve

Para as ações que todo mundo reconhece pelo ícone e que se repetem em muitas telas, num lugar fixo (o canto da gaveta, o topo do menu).

## Quando usar

- Fechar uma gaveta ou uma janela (o X no canto).
- Abrir, fechar e recolher o menu lateral.
- Sair do sistema, no rodapé do menu.

## Quando não usar

- Quando o ícone sozinho não é óbvio: use o **Botao** com ícone e texto. Na dúvida, escreva.
- Para a ação principal de uma tela: ela precisa de texto.
- Para uma ação perigosa (apagar): o ícone sozinho esconde o risco.

## Contexto e origem

Migrado do `sistema.css` (componente `botao-icone`). Aparece no menu lateral e nas gavetas de todas as telas de dentro, do início aos contratos. No protótipo, o rótulo ficava no `aria-label`; aqui ele é uma prop obrigatória (`rotulo`), para nenhum botão ficar mudo.

## Anatomia

1. **A área de clique:** 40 × 40px, sem fundo; o fundo `--cor-claro-2` só no hover.
2. **O ícone:** 24px, traço de 1.5px.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `icone` | `NomeDoIcone` | — | O ícone. Obrigatório. |
| `rotulo` | `string` | — | O que o botão faz, para o leitor de tela e a dica do mouse. Obrigatório. |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | Não envia o formulário sem querer. |

Aceita também as props do `<button>`, como `onClick`, `disabled` e `aria-expanded`.

## Estados

| Estado | Como fica |
|---|---|
| Normal | Só o ícone. |
| Hover | O fundo `--cor-claro-2`. |
| Foco pelo teclado | O contorno de 2px por dentro. |
| Desabilitado | O ícone em `--neutro-400`. |

## Acessibilidade

- O `rotulo` vira o `aria-label` e a dica do mouse (`title`).
- Num botão que abre e fecha alguma coisa (o menu), passe também o `aria-expanded`.

## Texto

O rótulo é a ação, no infinitivo: "Fechar", "Recolher o menu", "Sair do sistema".

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-BOTAOICONE.01 | um botão de ícone | o leitor de tela lê | o nome é o `rotulo` |
| CA-BOTAOICONE.02 | um botão de ícone | o mouse para em cima | a dica mostra o `rotulo` |
| CA-BOTAOICONE.03 | um botão de ícone num formulário | a pessoa clica | o formulário não é enviado |
| CA-BOTAOICONE.04 | os estados | a conferência de acessibilidade roda | não aparece nenhum problema |
