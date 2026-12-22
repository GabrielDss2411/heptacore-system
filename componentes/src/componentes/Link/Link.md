---
nome: Link
titulo: Link
categoria: base
situacao: pronto
origem: sistema.css · link
atualizado: 07/12/2026
---

# Link

O texto sublinhado que leva a outro lugar: outra página, um documento, a tela de senha nova.

## Para que serve

Para navegar. O link leva; o botão faz. Se o clique muda alguma coisa (salva, envia, apaga), é um botão.

## Quando usar

- Dentro de um texto ou de um aviso ("Criar uma senha nova", no aviso de bloqueio do login).
- Para abrir um documento do comercial (o contrato, a proposta), de preferência em outra aba.
- No rodapé ou numa nota, com o tamanho `nota`.

## Quando não usar

- Para uma ação (salvar, enviar, abrir uma janela): use o **Botao** ou o **BotaoTexto**.
- Para a navegação principal: use o **MenuLateral** (a migrar).
- Para um link com o peso de uma ação principal: use o **Botao** com `href`.

## Contexto e origem

Migrado do `sistema.css` (componente `link`). Aparece no login (no aviso de bloqueio) e no início. O sublinhado fica cinza (`--neutro-400`) e escurece no hover, para o link aparecer sem gritar.

## Anatomia

1. **O texto:** herda a fonte e o tamanho de onde está (ou 14px, no tamanho `nota`).
2. **O sublinhado:** 1px, afastado 3px, em `--neutro-400`.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `href` | `string` | — | Para onde leva. Obrigatório. |
| `tamanho` | `'normal' \| 'nota'` | `'normal'` | `nota` é 14px. |
| `target` | `string` | — | Com `_blank`, abre em outra aba e ganha o `rel="noopener noreferrer"`. |

Aceita também as props do `<a>`.

## Estados

| Estado | Como fica |
|---|---|
| Normal | Texto escuro, sublinhado cinza. |
| Hover | O sublinhado fica escuro. |
| Foco pelo teclado | O contorno de 2px na `--cor-foco`. |

## Acessibilidade

- É um `<a>` com `href`: abre com Enter e entra na ordem do Tab.
- O texto diz para onde leva, porque o leitor de tela pode listar só os links da página.
- Um link que abre em outra aba avisa no texto ("Abrir o contrato (abre em outra aba)") e ganha o `rel` de segurança sozinho.

## Texto

O destino, e não a ação de clicar: "Criar uma senha nova", "Ver a proposta". Nunca "clique aqui" ou "saiba mais" soltos.

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-LINK.01 | um link | ele aparece | ele é um `<a>` com o `href`, e o nome é o texto |
| CA-LINK.02 | um link com `target="_blank"` | ele aparece | ele tem o `rel="noopener noreferrer"` |
| CA-LINK.03 | um link com o tamanho `nota` | ele aparece | ele usa a classe `nota` (14px) |
| CA-LINK.04 | os tamanhos | a conferência de acessibilidade roda | não aparece nenhum problema |
