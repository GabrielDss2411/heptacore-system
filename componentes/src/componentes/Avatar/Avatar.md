---
nome: Avatar
titulo: Avatar
categoria: base
situacao: pronto
origem: sistema.css · avatar
atualizado: 07/12/2026
---

# Avatar

As iniciais de uma pessoa da equipe num quadrado azul-claro: quem cuida de um lead, de um cliente, de um projeto.

## Para que serve

Para a pessoa achar rápido o que é dela nas listas e no funil, pelo dono de cada registro.

## Quando usar

- **Tamanho `m` (32px):** nas listas (a coluna Dono) e na gaveta.
- **Tamanho `p` (24px):** dentro do card do funil e no cabeçalho de uma coluna.
- Ao lado do nome escrito, na maior parte das vezes.
- **`sozinho`:** quando o nome não está escrito ao lado (como no card do funil), para o avatar ser lido.

## Quando não usar

- Para um cliente ou uma empresa: o avatar é das pessoas da equipe. A empresa aparece pelo nome.
- Com foto: a marca não usa foto de rosto pequena no produto (os retratos da marca são em mosaico).
- Em círculo: a marca não usa o círculo; os cantos são quase retos, como as peças do H.

## Contexto e origem

Migrado do `sistema.css` (componente `avatar`). Aparece no início, no funil, nos leads, nos diagnósticos, nas propostas, nos clientes, nos projetos e nos contratos. No protótipo, as iniciais vinham escritas à mão; aqui elas saem do nome (a primeira letra do primeiro e do último nome).

## Anatomia

1. **O quadrado:** 32px (24px no `p`), fundo `--cor-destaque-suave`, raio de 4px.
2. **As iniciais:** duas letras em maiúscula, 12px (11px no `p`), 600, em `--azul-700`.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `nome` | `string` | — | O nome da pessoa. Obrigatório. |
| `tamanho` | `'m' \| 'p'` | `'m'` | 32px ou 24px. |
| `sozinho` | `boolean` | `false` | Sem o nome ao lado, o avatar é lido e mostra o nome na dica do mouse. |

## Estados

O avatar não tem estados de interação.

## Acessibilidade

- Com o nome ao lado (o padrão), o avatar não é lido (`aria-hidden`), para o leitor de tela não repetir "GS Gabriel Souza".
- Sozinho, ele é uma imagem com o nome (`role="img"` e `aria-label`).
- As iniciais em `--azul-700` no `--azul-100` passam no contraste AA.

## Texto

O nome completo da pessoa, como no cadastro da equipe. O avatar escolhe as iniciais.

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-AVATAR.01 | o nome "gabriel de souza" | o avatar aparece | ele mostra "GS" |
| CA-AVATAR.02 | um nome só ("Victor") | o avatar aparece | ele mostra "V" |
| CA-AVATAR.03 | um avatar ao lado do nome | o leitor de tela lê | o avatar não é lido |
| CA-AVATAR.04 | um avatar `sozinho` | o leitor de tela lê | ele lê o nome completo |
| CA-AVATAR.05 | os dois tamanhos e os dois modos | a conferência de acessibilidade roda | não aparece nenhum problema |
