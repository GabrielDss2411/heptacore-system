---
nome: CampoRotulado
titulo: Campo com rótulo
categoria: composto
situacao: pronto
origem: sistema.css · campo-rotulado
atualizado: 12/12/2026
---

# Campo com rótulo

O campo de um formulário: o rótulo visível em cima, a caixa, e embaixo a ajuda ou o erro.

## Para que serve

Para todo campo de formulário. Ele liga o rótulo, a ajuda e o erro ao campo do jeito certo, para a pessoa e para o leitor de tela, sem quem usa precisar lembrar dos `id` e dos `aria-*`.

## Quando usar

- Em todo formulário: o login, a senha nova, a nota de passagem, os dados de um lead.
- **`tipo="linha"`** (o padrão): uma linha de texto, e-mail, telefone ou senha (`type="password"`, com o olho).
- **`tipo="longo"`:** um texto de várias linhas, como a nota de passagem.
- **`tipo="selecao"`:** uma opção numa lista, com a **Selecao** (o dropdown da marca, com o detalhe e o ícone de cada opção). É o padrão para as escolhas novas desde 12/12/2026.
- **`tipo="escolha"`:** uma opção no `<select>` nativo, só quando o nativo for preciso (desde 12/12/2026, o sistema usa a seleção em todas as escolhas).
- **`acao`:** uma ação ligada ao campo, na linha do rótulo, como o "Esqueci a senha".

## Quando não usar

- Na busca de uma lista, que não tem rótulo visível: use o **Campo** com o `aria-label`.
- Para avisar um erro que vale para o formulário inteiro ("E-mail ou senha incorretos"): use o **Aviso**, em cima dos campos. O erro de um campo só fica embaixo dele.

## Contexto e origem

Migrado do `sistema.css` (componente `campo-rotulado`), o mesmo do app. O padrão do erro vem da pesquisa do login no Mobbin (`1-descoberta/pesquisa/login.md`): o erro substitui a ajuda no mesmo lugar, com três sinais (o texto, o ícone e a borda), e o que foi digitado continua no campo. O olho da senha mostra o ícone do que o clique faz (CA-1.04 do login).

## Anatomia

1. **A linha do rótulo:** o rótulo (14px, 600) à esquerda e a ação opcional à direita.
2. **O campo:** o **Campo**, o **CampoLongo** ou o **CampoEscolha**, com 8px de distância.
3. **A ajuda ou o erro:** 13px; o erro em `--cor-erro`, com o ícone de alerta.
4. **O olho (só na senha):** dentro do campo, à direita, com 44px de área de clique.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `rotulo` | `string` | — | O nome do campo. Obrigatório. |
| `tipo` | `'linha' \| 'longo' \| 'escolha' \| 'selecao'` | `'linha'` | A forma do campo. |
| `ajuda` | `ReactNode` | — | O texto de apoio. |
| `erro` | `string` | — | A mensagem de erro. Com ela, o campo fica inválido. |
| `acao` | `ReactNode` | — | Uma ação na linha do rótulo. |
| `id` | `string` | criado | O id do campo. |
| `opcoes` | `Array<{ valor, texto }>` | — | No `tipo="escolha"` e no `tipo="selecao"`: as opções (na seleção, também o `detalhe` e o `icone`). |
| `valor`, `aoMudar` | — | — | No `tipo="selecao"`: o valor escolhido e o aviso da escolha, como na **Selecao**. |

Aceita também as props do campo de baixo (`type`, `name`, `value`, `onChange`, `autoComplete`, `required`…).

## Estados

| Estado | Como fica |
|---|---|
| Normal | O rótulo, o campo e a ajuda (se houver). |
| Foco | A borda do campo escura e mais grossa. |
| Erro | A borda vermelha, a ajuda trocada pelo erro, com o ícone. O valor fica. |
| Senha escondida | O olho aberto ("Mostrar a senha"). |
| Senha à mostra | O olho riscado ("Esconder a senha"). |

## Acessibilidade

- O `<label>` é ligado ao campo pelo `id`: o clique no rótulo leva ao campo, e o leitor de tela lê o nome.
- A ajuda e o erro são ligados pelo `aria-describedby`, e o erro marca o campo com `aria-invalid`.
- O erro não depende só da cor: tem o texto e o ícone.
- O olho é um botão com `aria-pressed` e o rótulo do que ele faz.

## Texto

- O rótulo é um substantivo curto: "E-mail", "Senha", "Nota de passagem".
- O erro diz o que fazer, e não só o que está errado: "Confira o e-mail. Ele precisa ter o @ e o domínio, como nome@heptacore.com.br."
- O erro de campo vazio pede o dado: "Digite o seu e-mail."

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-CAMPOROTULADO.01 | um campo com rótulo | a pessoa clica no rótulo | o foco vai para o campo, e o nome do campo é o rótulo |
| CA-CAMPOROTULADO.02 | um campo com ajuda | o leitor de tela lê o campo | a ajuda é lida junto (`aria-describedby`) |
| CA-CAMPOROTULADO.03 | um campo com erro | ele aparece | o erro toma o lugar da ajuda, ligado ao campo, e o campo fica inválido |
| CA-CAMPOROTULADO.04 | um campo com erro e um valor digitado | o erro aparece | o valor continua no campo |
| CA-CAMPOROTULADO.05 | uma senha digitada | a pessoa clica no olho | a senha aparece, e o rótulo do botão muda para "Esconder a senha" |
| CA-CAMPOROTULADO.06 | um campo com `acao` | ele aparece | a ação fica na linha do rótulo |
| CA-CAMPOROTULADO.07 | os tipos `longo` e `escolha` | eles aparecem | eles ganham o mesmo rótulo, a ajuda e o erro |
| CA-CAMPOROTULADO.08 | os tipos e os estados | a conferência de acessibilidade roda | não aparece nenhum problema |
