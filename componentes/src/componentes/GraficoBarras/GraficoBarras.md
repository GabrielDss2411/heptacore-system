---
nome: GraficoBarras
titulo: Gráfico de barras
categoria: composto
situacao: pronto
origem: novo · fluxo 11.1
atualizado: 19/12/2026
---

# Gráfico de barras

As barras de duas ou mais séries lado a lado, um grupo por período, com o resumo do grupo quando o mouse ou o foco passa por ele: as entradas e as saídas de cada mês.

## Para que serve

Para comparar poucas séries ao longo de poucos períodos e ver de relance se o período melhorou ou piorou, como as entradas e as saídas dos últimos 6 meses no financeiro (RN-11.09). O valor exato aparece no resumo, e não em cima de cada barra, para o gráfico continuar limpo.

## Quando usar

- Duas ou três séries que se comparam no mesmo período (entradas e saídas, previsto e realizado).
- De 3 a 12 períodos (os meses, as semanas).
- Com `aoEscolher`, quando o clique num período leva a página para ele (o mês do financeiro).

## Quando não usar

- Para a parte de cada item num total (as saídas por categoria): use a **BarraDeParte**, que mostra o valor e a porcentagem em texto.
- Para um número só, com a comparação: use os **Números** do painel.
- Para uma tendência longa, com dezenas de pontos: o gráfico de linha (a migrar, `numeros__linha` do painel).
- Para mais de três séries: o gráfico vira ruído; separe em dois gráficos ou numa tabela.

## Contexto e origem

Criado para o fluxo 11 (o financeiro), a partir da pesquisa no Mobbin (`1-descoberta/pesquisa/financeiro.md`): as barras lado a lado do Bonsai ("Income & Expenses") e o resumo do mês no foco do HoneyBook ("Cashflow"). Do Mobbin veio só o padrão. As cores são as da marca, que não tem verde: o azul para a série em destaque e o neutro-400 para a comparação. O pedido do usuário foi um financeiro "útil e clean", por isso o gráfico não tem rótulo em cada barra, grade cheia nem eixo à direita.

## Anatomia

1. **A legenda:** o quadrado da cor e o nome de cada série, em cima.
2. **O eixo:** três linhas tracejadas (o zero, a metade e o teto), com o valor curto à esquerda, em mono. O teto é um número redondo acima do maior valor.
3. **O grupo:** as barras do período, lado a lado, com o rótulo curto embaixo. O grupo escolhido e o grupo no foco ganham o fundo azul-claro.
4. **O resumo:** o nome do período, o valor de cada série e a linha a mais (`extra`), como o resultado, em vermelho quando é negativo.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `titulo` | `string` | — | O que o gráfico mostra, para o leitor de tela. Obrigatório. |
| `series` | `{ nome, tom: 'destaque' \| 'neutro' }[]` | — | As séries, na ordem das barras. |
| `grupos` | `{ rotulo, nome?, valores, extra? }[]` | — | Os períodos, com um valor por série. |
| `formatar` | `(v) => string` | número brasileiro | O valor no resumo. |
| `formatarEixo` | `(v) => string` | o `formatar` | O valor curto no eixo (R$ 12 mil). |
| `escolhido` | `number` | — | O grupo marcado (o mês aberto). |
| `aoEscolher` | `(i) => void` | — | O clique num grupo. Sem ele, o grupo não é botão. |
| `altura` | `number` | `200` | A altura das barras, em px. |

## Estados

- **Normal:** as barras e o rótulo.
- **No foco ou no mouse:** o fundo azul-claro no grupo e o resumo ao lado (à esquerda, na segunda metade, para não sair do gráfico).
- **Escolhido:** o fundo azul-claro e o rótulo em peso médio, e o `aria-current` no botão.
- **Valor zero:** a barra fica com 2px, para o período não parecer vazio por erro.

## Acessibilidade

- Cada grupo é um botão (com `aoEscolher`) ou uma imagem que recebe o foco, com o nome inteiro: "Outubro de 2026, Entradas R$ 17.040,00, Saídas R$ 4.130,90, Resultado R$ 12.909,10". O leitor de tela lê o resumo sem depender da cor nem do mouse.
- O resumo visual e a legenda ficam escondidos do leitor de tela, porque o nome do grupo já diz tudo.
- A série nunca fica só na cor: a legenda e o resumo dizem o nome.
- O foco é visível (a borda de 2px), e o Tab passa de período em período.
- O movimento das barras some com o `prefers-reduced-motion`.

## Texto

O rótulo do período é curto (Jul, Ago), e o nome é inteiro ("Julho de 2026"). O nome da série é um substantivo no plural ("Entradas", "Saídas").

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-GRAFICOBARRAS.01 | um gráfico de duas séries e três períodos | ele aparece | cada período tem as duas barras, na altura proporcional ao teto do eixo |
| CA-GRAFICOBARRAS.02 | o maior valor 17.040 | o eixo aparece | o teto é 20.000, com a metade em 10.000 e o zero |
| CA-GRAFICOBARRAS.03 | um gráfico | o foco passa por um período | aparece o resumo com o nome do período, o valor de cada série e o extra |
| CA-GRAFICOBARRAS.04 | um gráfico com `aoEscolher` | a pessoa clica num período | o `aoEscolher` recebe o índice dele, e o escolhido tem o `aria-current` |
| CA-GRAFICOBARRAS.05 | um gráfico sem `aoEscolher` | ele aparece | nenhum período é botão, e cada um tem o nome inteiro para o leitor de tela |
| CA-GRAFICOBARRAS.06 | o gráfico | a conferência de acessibilidade roda | não aparece nenhum problema |
