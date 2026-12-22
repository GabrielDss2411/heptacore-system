---
nome: BarraDeParte
titulo: Barra de parte
categoria: composto
situacao: pronto
origem: novo · fluxo 11.1
atualizado: 19/12/2026
---

# Barra de parte

A parte de um item num total: o nome, o valor, a porcentagem e o trilho, como cada categoria em "Para onde foi o dinheiro" no financeiro.

## Para que serve

Para mostrar como um total se divide entre poucos itens, do maior para o menor, com o valor exato em texto e a proporção no trilho (RN-11.10). Lê mais rápido que a pizza e cabe na largura do celular.

## Quando usar

- Numa lista de até 8 itens que somam um total (as saídas por categoria, os leads por origem).
- Quando o valor de cada item importa, além da proporção.

## Quando não usar

- Para comparar períodos (os meses): use o **GraficoBarras**.
- Para o progresso de uma coisa só até uma meta (o recebido de um contrato): o trilho "recebido" da tabela dos contratos (a migrar).
- Para mais de 8 itens: junte os menores em "Outras".

## Contexto e origem

Criado para o fluxo 11 (o financeiro), a partir da pesquisa no Mobbin (`1-descoberta/pesquisa/financeiro.md`): as despesas por conta do Mercury e o Profit & Loss do QuickBooks, no lugar da rosca. O trilho tem o mesmo desenho do "recebido" dos contratos (6px, fundo neutro-100, cheio no azul da marca).

## Anatomia

1. **O nome**, com o detalhe opcional embaixo ("3 lançamentos").
2. **O valor**, à direita, com a porcentagem depois do ponto ("R$ 800,00 · 33%").
3. **O trilho:** 6px, com a parte cheia no azul da marca (ou no neutro-400).

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `rotulo` | `string` | — | O nome do item. |
| `valor` | `string` | — | O valor, já formatado. |
| `parte` | `number` | — | A parte no total, de 0 a 100. |
| `detalhe` | `string` | — | A linha curta embaixo do nome. |
| `tom` | `'destaque' \| 'neutro'` | `'destaque'` | A cor do trilho. |

## Estados

Não tem estados de interação: ela não é clicável. Com a parte acima de 0 e abaixo de 1, o texto diz "<1%" e o trilho guarda 2px, para o item não parecer zerado.

## Acessibilidade

- O sentido está no texto (o nome, o valor e a porcentagem). O trilho é desenho e fica escondido do leitor de tela.
- Quem usa põe cada barra num `<li>`, para o leitor de tela dizer quantos itens a lista tem.

## Texto

O nome da categoria como aparece no resto do sistema. O valor no formato brasileiro, com o R$ e os centavos.

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-BARRADEPARTE.01 | uma barra com o nome, o detalhe, o valor e a parte 42,1 | ela aparece | mostra o nome, o detalhe e "R$ 1.022,40 · 42%" |
| CA-BARRADEPARTE.02 | a parte 18,5, e depois 130 | ela aparece | o trilho tem 18,5%, e depois 100% |
| CA-BARRADEPARTE.03 | a parte 0,4 | ela aparece | o texto diz "<1%" |
| CA-BARRADEPARTE.04 | uma barra numa lista | a conferência de acessibilidade roda | não aparece nenhum problema |
