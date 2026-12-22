---
nome: MenuSuspenso
titulo: Menu suspenso
categoria: composto
situacao: pronto
origem: novo · pedido do usuário, 12/12/2026
atualizado: 12/12/2026
---

# Menu suspenso

O dropdown de ações: o botão (por padrão, os três pontos) que abre a lista das ações que não cabem na tela.

## Para que serve

Para guardar as ações secundárias de um registro sem encher a tela de botões: as ações de uma linha da tabela, do cabeçalho do cliente ou da gaveta do lead ("Mudar o dono", "Copiar o WhatsApp", "Marcar como perdido").

## Quando usar

- Com 3 ou mais ações secundárias no mesmo lugar.
- Nas linhas de uma tabela, para as ações de cada linha sem uma coluna de botões.
- A ação que apaga ou tira algo entra com `perigo`, em vermelho, no fim, depois de um `'separador'`.

## Quando não usar

- Para escolher um valor que fica guardado (a origem, o dono no formulário): use a **Selecao**.
- Para a ação principal da tela ("Novo lead", "Cadastrar o lead"): use o **Botao**, à mostra. O que vai para o menu some da vista.
- Com uma ou duas ações: deixe os botões à mostra (o **Botao** ou o **BotaoTexto**).

## Contexto e origem

Criado junto com a **Selecao** ("nós estamos sem componente de dropdown né? crie eles", 12/12/2026). Feito com o Radix Dropdown Menu, como a `kit/skills/componentes.md` pede para o menu suspenso: o Radix cuida do teclado, do foco e do leitor de tela. O botão padrão tem a medida do **BotaoIcone** (40px), e o menu é o mesmo painel da lista da **Selecao**. O ícone dos três pontos (`reticencias`) entrou no conjunto do Heroicons da biblioteca.

O menu não é modal (a página continua rolando com ele aberto) e abre dentro do `<dialog>` quando está numa janela ou numa gaveta, como a Selecao.

## Anatomia

1. **O botão:** os três pontos, sem fundo até o hover, ou o `gatilho` que quem usa passar.
2. **O menu:** no mínimo 13rem, alinhado ao fim do botão (ou ao início), 4px abaixo.
3. **A ação:** o ícone opcional em cinza e o verbo. A de perigo, em vermelho.
4. **O separador:** o traço de 1px entre os grupos.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `itens` | `Array<{ texto, icone?, aoEscolher, perigo?, desativado? } \| 'separador'>` | — | As ações, na ordem. |
| `rotulo` | `string` | — | O nome do botão e do menu ("Mais ações do lead"). Obrigatório. |
| `gatilho` | `ReactNode` | os três pontos | O botão que abre o menu (um `Botao`, por exemplo). |
| `alinhar` | `'inicio' \| 'fim'` | `'fim'` | O lado em que o menu se alinha ao botão. |

## Estados

| Estado | Como fica |
|---|---|
| Fechado | Só o botão. |
| Hover e aberto | O botão com o fundo claro. |
| Ação em destaque | O fundo claro (pelo mouse ou pelas setas). |
| Ação de perigo | O texto e o ícone em vermelho. |
| Ação desativada | O texto cinza, sem clique. |

## Acessibilidade

- O botão tem o nome do `rotulo` e diz que abre um menu (`aria-haspopup`, `aria-expanded`).
- O teclado inteiro: o Enter, o espaço e a seta para baixo abrem; as setas andam pelas ações; o Enter escolhe; o Esc fecha; a primeira letra pula para a ação.
- O foco volta para o botão ao fechar.

## Texto

- Cada ação é um verbo que diz o que acontece: "Copiar o WhatsApp", e não "WhatsApp".
- O `rotulo` diz de quem são as ações: "Mais ações do lead".

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-MENUSUSPENSO.01 | o menu fechado | ele aparece | o botão tem o nome do rótulo e diz que abre um menu |
| CA-MENUSUSPENSO.02 | o menu fechado | a pessoa clica no botão e escolhe "Copiar o WhatsApp" | a ação roda uma vez, e o menu fecha |
| CA-MENUSUSPENSO.03 | o foco no botão | a pessoa aperta o Enter, anda com a seta e aperta o Enter | a ação roda só pelo teclado |
| CA-MENUSUSPENSO.04 | o menu aberto | a pessoa aperta o Esc | o menu fecha, nada roda, e o foco volta ao botão |
| CA-MENUSUSPENSO.05 | uma ação desativada | a pessoa clica nela | nada roda |
| CA-MENUSUSPENSO.06 | o menu aberto, com um separador e uma ação de perigo | ele aparece | o separador e a ação de perigo aparecem, na ordem dos itens |
| CA-MENUSUSPENSO.07 | o menu aberto e fechado | a conferência de acessibilidade roda | não aparece nenhum problema |
