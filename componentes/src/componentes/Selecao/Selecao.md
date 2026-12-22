---
nome: Selecao
titulo: Seleção
categoria: base
situacao: pronto
origem: novo · pedido do usuário, 12/12/2026 (o fluxo 10 foi o primeiro a usar)
atualizado: 12/12/2026
---

# Seleção

O dropdown do produto: o campo que abre a lista das opções, com a marca na escolhida e, quando ajuda, um ícone e uma linha de apoio em cada opção.

## Para que serve

Para escolher uma opção numa lista: a origem e o dono de um lead, o segmento, a etapa, quem decide. A lista abre com o visual da marca (o `<select>` nativo abre a lista do sistema operacional, que muda em cada computador e não aceita o detalhe nem o ícone).

## Quando usar

- De 4 a uns 15 itens, quando a pessoa escolhe um só: a origem, o segmento, o dono, o tamanho da equipe.
- Quando a opção precisa de uma explicação curta embaixo (`detalhe`), como os motivos da perda.
- **No formulário, pelo `CampoRotulado` com `tipo="selecao"`**, que liga o rótulo, a ajuda e o erro.
- **`tamanho="p"`** nos filtros de uma lista e na etapa da gaveta.

## Quando não usar

- Com 2 ou 3 opções que a pessoa precisa comparar (a etapa do novo lead, o motivo da perda): use as opções à mostra (`.opcoes` com o `input radio`), que mostram tudo sem um clique a mais.
- Para uma ação ("Mudar o dono", "Copiar o WhatsApp"): use o **MenuSuspenso**. A seleção guarda um valor; o menu faz alguma coisa.
- Com uma lista longa que pede busca (as cidades, os clientes): fica para o componente de busca com lista, que ainda não existe.
- Para escolher várias opções: fica para a seleção múltipla, que ainda não existe.

## Contexto e origem

Criada a pedido do usuário ("nós estamos sem componente de dropdown né? crie eles", 12/12/2026), quando o sistema passou a ser construído só em React. Antes, todas as escolhas usavam o `CampoEscolha` (o `<select>` nativo), que continua na biblioteca para quem precisa do nativo. Na mesma tarefa, todas as escolhas do sistema passaram para a seleção: os filtros, a etapa da gaveta, o closer das janelas, a fase e os sinais da saúde do cliente.

Feita com o Radix Select, como a `kit/skills/componentes.md` pede para o select personalizado: o Radix cuida do teclado, do foco e do leitor de tela, e o visual é o nosso. O campo tem a mesma medida, a borda, o foco e o erro do **Campo**; a lista é o painel claro com a borda de 1px e a `--sombra-flutua` da marca.

A lista abre dentro do `<dialog>` quando o campo está numa janela ou numa gaveta, porque o `<dialog>` aberto como modal fica na camada de cima da página e cobriria uma lista aberta fora dele.

## Anatomia

1. **O campo:** o valor escolhido (com o ícone, se a opção tiver) ou o marcador em cinza ("Escolha"), e a seta, que vira para cima com a lista aberta.
2. **A lista:** no mínimo da largura do campo, até 20rem de altura (com as setas de rolar quando passa), 4px abaixo do campo.
3. **A opção:** o ícone opcional, o texto, o detalhe opcional embaixo e a marca (o check) à direita na escolhida.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `opcoes` | `Array<{ valor, texto, detalhe?, icone?, desativada? }>` | — | As opções, na ordem da lista. O `valor` nunca é vazio. |
| `valor` | `string` | — | O valor escolhido, controlado. `''` mostra o marcador. |
| `valorInicial` | `string` | — | O valor do começo, quando não é controlado. |
| `aoMudar` | `(valor: string) => void` | — | Chamado com o valor escolhido. |
| `marcador` | `string` | `'Escolha'` | O texto antes de escolher. |
| `tamanho` | `'m' \| 'p'` | `'m'` | 48px no formulário, 40px nos filtros. |
| `desativado` | `boolean` | — | Não abre. |
| `name`, `required` | — | — | A escolha vai no envio do formulário, como num select. |
| `id`, `aria-label`, `aria-describedby`, `aria-invalid` | — | — | O nome e as ligações do campo (o `CampoRotulado` passa sozinho). |

## Estados

| Estado | Como fica |
|---|---|
| Sem escolha | O marcador "Escolha", em cinza. |
| Escolhido | O texto da opção (e o ícone dela). |
| Hover | A borda mais escura. |
| Foco e aberto | A borda escura e mais grossa; a seta para cima. |
| Opção em destaque | O fundo claro (pelo mouse ou pelas setas). |
| Opção escolhida | O texto em 600 e o check azul. |
| Opção desativada | O texto cinza, sem clique. |
| Erro | A borda vermelha (com o erro embaixo, pelo `CampoRotulado`). |
| Desativado | O fundo claro e o texto cinza, sem abrir. |

## Acessibilidade

- O campo é um botão com o papel `combobox`, ligado à lista (`listbox`) e com o nome do rótulo.
- O teclado inteiro: o Enter, o espaço e as setas abrem; as setas andam pelas opções, o Enter escolhe, o Esc fecha sem mudar, e a primeira letra pula para a opção.
- O foco volta para o campo ao fechar.
- A escolhida não depende só da cor: tem o check e o peso do texto.

## Texto

- O marcador é "Escolha", e não o nome do campo (o nome já está no rótulo).
- As opções começam com maiúscula, sem ponto final, com as palavras da pessoa ("Decide junto com um sócio").
- O detalhe é uma frase curta que ajuda a escolher, sem repetir o texto.

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-SELECAO.01 | a seleção sem escolha | ela aparece | o campo mostra o marcador "Escolha", e o nome do campo é o rótulo |
| CA-SELECAO.02 | a seleção fechada | a pessoa clica no campo e escolhe "Indicação" | a lista fecha, o campo mostra "Indicação", e o `aoMudar` recebe o valor |
| CA-SELECAO.03 | a lista aberta | ela aparece | a opção escolhida tem a marca (`aria-selected`), e o detalhe de cada opção aparece embaixo do texto |
| CA-SELECAO.04 | o foco no campo | a pessoa aperta a seta para baixo, anda e aperta o Enter | a opção é escolhida só pelo teclado, e o foco volta ao campo |
| CA-SELECAO.05 | a lista aberta | a pessoa aperta o Esc | a lista fecha sem mudar a escolha |
| CA-SELECAO.06 | uma opção desativada | a pessoa clica nela | nada muda |
| CA-SELECAO.07 | o valor controlado | quem usa troca para `''` | o campo volta para o marcador |
| CA-SELECAO.08 | o `CampoRotulado` com `tipo="selecao"` e um erro | ele aparece | o campo fica inválido, e o erro é ligado a ele |
| CA-SELECAO.09 | os estados | a conferência de acessibilidade roda | não aparece nenhum problema |
