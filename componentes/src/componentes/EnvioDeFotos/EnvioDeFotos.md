---
nome: EnvioDeFotos
titulo: Envio de fotos
categoria: composto
situacao: pronto
origem: novo · fluxo 15.1
atualizado: 17/12/2026
---

# Envio de fotos

A parte do formulário onde a pessoa anexa as fotos de um pedido: "Arraste as fotos para cá ou escolha no computador", com as miniaturas e o X para tirar cada uma.

## Para que serve

Para o cliente mostrar o que está vendo (o erro na tela, o lugar do ajuste) sem precisar descrever tudo em texto, e para a equipe receber as fotos junto do pedido, e não soltas no WhatsApp.

## Quando usar

- Num formulário que aceita imagens como prova ou exemplo, como o ticket do suporte (15.1).
- Quando a pessoa pode mandar mais de uma imagem, com um limite conhecido.

## Quando não usar

- Para anexar documentos (PDF, planilha, contrato): use um campo de arquivo próprio para documentos (ainda não existe), porque o limite, os tipos e a lista são outros.
- Para a foto de perfil, que é uma foto só e cortada: use o **Avatar** com a troca de imagem (ainda não existe).

## Contexto e origem

Novo, criado para o ticket do suporte (fluxo 15, `2-especificacao/flows/15-suporte.md`, RN-15.05). O padrão vem do Mobbin (`1-descoberta/pesquisa/portal-e-suporte.md`): a área de arrastar ou clicar com o limite escrito embaixo e a lista do que já subiu, com o X para tirar (Resend e Zendesk). O usuário foi avisado antes da criação, como pede a regra de 17/12/2026.

O componente só escolhe e mostra as fotos. Enviar para o armazenamento é de quem usa (RT-15.02): no protótipo, as fotos ficam no navegador.

## Anatomia

1. **O rótulo:** 14px, 600, escuro, como o do CampoRotulado.
2. **A área:** borda tracejada de 1px, raio de 4px, 20px de padding em cima e embaixo; o ícone da foto e a chamada, com "escolha no computador" como um botão em forma de link.
3. **A ajuda:** o limite, os tipos e o tamanho, em 13px. O erro do formulário toma o lugar dela, em vermelho e com o ícone.
4. **As recusadas:** uma linha por foto que não entrou, com o nome e o motivo, em vermelho.
5. **A lista:** uma linha por foto, com a miniatura de 48px, o nome, o tamanho e o X.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `rotulo` | `string` | — | O nome do grupo ("Fotos"). Obrigatório. |
| `fotos` | `Foto[]` | — | As fotos escolhidas. O componente é controlado. |
| `aoMudar` | `(fotos: Foto[]) => void` | — | Recebe a lista nova. |
| `limite` | `number` | `5` | Quantas fotos cabem. |
| `maximoMb` | `number` | `5` | O tamanho máximo de cada foto, em MB. |
| `ajuda` | `string` | o limite, os tipos e o tamanho | O texto de apoio. |
| `erro` | `string` | — | O erro do formulário para o grupo. |

Aceita também as props do `<fieldset>`. A `Foto` tem `id`, `nome`, `tamanho` (em bytes), `url` (a miniatura) e `arquivo` (o `File`).

## Estados

| Estado | Como fica |
|---|---|
| Vazio | A área com a chamada e a ajuda. |
| Arrastando por cima | A borda e o fundo no azul da marca. |
| Com fotos | A lista embaixo, com "N de 5 fotos" para o leitor de tela. |
| Cheio | A borda sólida, o fundo claro e "Você chegou ao limite de 5 fotos. Tire uma para trocar." |
| Foto recusada | A linha vermelha com o nome e o motivo; as outras fotos continuam. |
| Erro do formulário | A borda da área e a ajuda em vermelho, com o ícone. |
| Foco pelo teclado | O contorno no "escolha no computador" e no X de cada foto. |

## Acessibilidade

- O grupo é um `<fieldset>` com a `<legend>`, e a ajuda é ligada por `aria-describedby`.
- Escolher pelo teclado: "escolha no computador" é um `<button>` que abre a janela do sistema; arrastar é só um atalho para o mouse.
- O campo de arquivo fica escondido do leitor de tela e do Tab, para não haver dois caminhos para a mesma coisa.
- As recusadas têm `role="alert"`: o leitor de tela lê o motivo assim que ele aparece.
- Cada miniatura tem o nome do arquivo como `alt`, e cada X tem o nome ("Tirar erro-orcamento.png").
- O erro não depende só da cor: tem o ícone e o texto.

## Texto

- A chamada diz as duas saídas: "Arraste as fotos para cá ou escolha no computador".
- O motivo diz qual foto e por quê, com o número: "tela.png não entrou: tem 8 MB, e o máximo é 5 MB.", e não "Arquivo inválido".

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-ENVIODEFOTOS.01 | o grupo vazio | ele aparece | o rótulo, a chamada com o botão "escolha no computador" e a ajuda com o limite aparecem |
| CA-ENVIODEFOTOS.02 | o grupo vazio | a pessoa escolhe duas fotos em PNG | as duas entram na lista, com o nome e o tamanho |
| CA-ENVIODEFOTOS.03 | uma foto de 8 MB | a pessoa escolhe a foto | ela não entra, e a mensagem diz o nome, o tamanho e o máximo |
| CA-ENVIODEFOTOS.04 | um arquivo PDF | a pessoa escolhe o arquivo | ele não entra, e a mensagem diz que só fotos em JPG, PNG ou WebP entram |
| CA-ENVIODEFOTOS.05 | quatro fotos e o limite de 5 | a pessoa escolhe mais duas | só uma entra, e a outra mostra o motivo do limite |
| CA-ENVIODEFOTOS.06 | uma foto na lista | a pessoa clica em "Tirar <nome>" | a foto sai da lista |
| CA-ENVIODEFOTOS.07 | cinco fotos | o grupo aparece | a chamada vira "Você chegou ao limite de 5 fotos" |
| CA-ENVIODEFOTOS.08 | as fotos soltas na área | a pessoa arrasta e solta | elas entram como se tivessem sido escolhidas |
| CA-ENVIODEFOTOS.09 | o vazio, com fotos e com erro | a conferência de acessibilidade roda | não aparece nenhum problema |
