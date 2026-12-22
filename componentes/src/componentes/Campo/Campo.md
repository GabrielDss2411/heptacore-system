---
nome: Campo
titulo: Campo
categoria: base
situacao: pronto
origem: sistema.css · campo e campo-variacoes
atualizado: 07/12/2026
---

# Campo

A caixa onde a pessoa digita ou escolhe: `Campo` (uma linha), `CampoLongo` (texto longo) e `CampoEscolha` (uma opção numa lista).

## Para que serve

É a peça de baixo de todo formulário. Sozinho, ele não tem rótulo: num formulário, use sempre o **CampoRotulado**, que junta o rótulo, a ajuda e o erro.

## Quando usar

- **`Campo` sozinho:** só na busca de uma lista (a busca dos leads), com o `aria-label` e o `type="search"`.
- **`CampoEscolha` tamanho `p`:** os filtros da barra de uma lista (a origem, o dono) e a etapa na gaveta.
- **Dentro do CampoRotulado:** em todo formulário.

## Quando não usar

- Num formulário, sem rótulo visível: o texto de exemplo (`placeholder`) some quando a pessoa digita e não substitui o rótulo. Use o **CampoRotulado**.
- Para escolher entre duas ou três opções que a pessoa precisa ver de uma vez: use as **Opções** (a migrar), e não um `CampoEscolha`.
- Para ligar e desligar uma coisa: use uma caixa de marcar ou um interruptor (ainda não existem).

## Contexto e origem

Migrado do `sistema.css` (componentes `campo` e `campo-variacoes`), o mesmo do app. O `campo-variacoes` do protótipo (o texto longo e o campo de 40px) virou o `CampoLongo` e o `tamanho="p"`. O erro aparece pelo `aria-invalid`, com a borda vermelha; a mensagem do erro fica no CampoRotulado.

## Anatomia

1. **A caixa:** fundo branco (`--cor-superficie`), borda de 1px em `--cor-borda`, raio de 4px, 48px de altura (40px no `p`).
2. **O texto:** Space Grotesk 400, 16px (14px no `p`); o texto de exemplo em `--neutro-500`.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `tamanho` | `'m' \| 'p'` | `'m'` | No `Campo` e no `CampoEscolha`: 48px na largura toda, ou 40px. |
| `opcoes` | `Array<{ valor, texto }>` | — | No `CampoEscolha`: as opções. |
| `aria-invalid` | `boolean` | — | Mostra a borda de erro. |

Aceitam também as props do `<input>`, do `<textarea>` e do `<select>`, inclusive o `ref`.

## Estados

| Estado | Como fica |
|---|---|
| Normal | A borda em `--cor-borda`. |
| Hover | A borda em `--neutro-400`. |
| Foco | A borda escura, com 2px (1px de borda e 1px de sombra por dentro). |
| Erro (`aria-invalid`) | A borda vermelha (`--cor-erro`), também no foco. |
| Desabilitado | O fundo `--cor-claro-1` e o texto em `--neutro-500`. |

## Acessibilidade

- Sozinho, o campo precisa do `aria-label` (ou de um `<label>` ligado pelo `id`).
- O foco é a borda mais grossa e escura, visível sem depender da cor.
- Os campos de e-mail e senha usam o `autocomplete` certo (`email`, `current-password`, `new-password`), para o gerenciador de senhas funcionar.

## Texto

O texto de exemplo mostra o formato, e não repete o rótulo: "nome@empresa.com.br", e não "Digite o seu e-mail".

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-CAMPO.01 | um campo com `aria-label` | a pessoa digita | o valor aparece, e o nome do campo é o rótulo |
| CA-CAMPO.02 | um campo com `aria-invalid` | ele aparece | ele está marcado como inválido para o leitor de tela |
| CA-CAMPO.03 | um `CampoEscolha` com opções | a pessoa escolhe uma | o valor muda para a opção escolhida |
| CA-CAMPO.04 | um `CampoLongo` | a pessoa digita várias linhas | o texto inteiro fica no campo |
| CA-CAMPO.05 | as três formas | a conferência de acessibilidade roda | não aparece nenhum problema |
