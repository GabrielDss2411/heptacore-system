---
nome: BotaoTexto
titulo: Botão de texto
categoria: base
situacao: pronto
origem: sistema.css · botao-texto
atualizado: 07/12/2026
---

# Botão de texto

A ação de menor peso, sem fundo e sem borda: "Voltar", "Limpar filtros", "Enviar de novo".

## Para que serve

Para as ações secundárias que ficam perto do conteúdo e não podem competir com o botão principal.

## Quando usar

- Para voltar a um passo anterior ("Voltar ao login").
- Para desfazer um filtro ou uma escolha ("Limpar filtros").
- Para a ação que a pessoa só faz de vez em quando ("Enviar de novo", na confirmação do e-mail).

## Quando não usar

- Para a ação principal da tela: use o **Botao** `principal`.
- Para levar a outra página dentro de um texto: use o **Link**.
- Para uma ação só com ícone: use o **BotaoIcone**.
- Para uma ação perigosa (apagar, marcar como perdido): o peso baixo esconde o risco. Use o **Botao** e a janela de confirmação.

## Contexto e origem

Migrado do `sistema.css` (componente `botao-texto`), o mesmo do app. Aparece nas telas de senha do login, nos filtros do funil, dos leads, dos diagnósticos e das propostas. Tem 44px de altura, a área mínima de toque, mesmo sem fundo.

## Anatomia

1. **O ícone (opcional):** 20px, antes do texto, com 6px de distância.
2. **O texto:** Space Grotesk 600, 16px, no `--cor-escuro-0`.
3. **A área de clique:** 44px de altura, com 8px dos lados; o fundo `--cor-card` só aparece no hover.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `icone` | `NomeDoIcone` | — | Um ícone antes do texto. |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | Não envia o formulário sem querer. |

Aceita também as props do `<button>`, como `onClick` e `disabled`.

## Estados

| Estado | Como fica |
|---|---|
| Normal | Só o texto. |
| Hover | O fundo `--cor-card` aparece. |
| Foco pelo teclado | O contorno de 2px na `--cor-foco`, afastado 2px. |
| Desabilitado | O texto em `--neutro-500`, com o cursor de proibido. |

## Acessibilidade

- É um `<button>`, com o `type` padrão `button`.
- A área de clique tem 44px de altura, mesmo sem fundo.
- O ícone é decorativo: o nome do botão é o texto.

## Texto

Um verbo curto e direto: "Voltar", "Limpar filtros", "Enviar de novo". Sem "Clique aqui".

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-BOTAOTEXTO.01 | um botão de texto num formulário, sem `type` | a pessoa clica | o formulário não é enviado |
| CA-BOTAOTEXTO.02 | um botão de texto com ícone | o leitor de tela lê | o nome é só o texto |
| CA-BOTAOTEXTO.03 | um botão de texto desabilitado | a pessoa clica | nada acontece |
| CA-BOTAOTEXTO.04 | os estados | a conferência de acessibilidade roda | não aparece nenhum problema |
