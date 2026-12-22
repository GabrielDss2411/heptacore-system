---
nome: Botao
titulo: Botão
categoria: base
situacao: pronto
origem: sistema.css · botao, botao carregando e botao-p
atualizado: 07/12/2026
---

# Botão

A ação de uma tela: entrar, salvar, enviar, mudar a etapa. O texto diz o que acontece quando a pessoa clica.

## Para que serve

Para a pessoa fazer uma ação que muda alguma coisa (enviar um formulário, salvar, abrir uma janela de confirmação) ou, com `href`, para ir a outra página com o peso de uma ação ("Abrir o contrato").

## Quando usar

- **`principal`:** a ação que a tela existe para fazer. **Um só por tela** (ou por janela, ou por gaveta), porque dois azuis brigam pela atenção (regra do manual da marca: "Um principal por tela").
- **`contorno`:** as outras ações da mesma tela, como "Cancelar" ao lado de "Salvar", ou "Ver todos" num painel.
- **Tamanho `m` (48px, a largura toda):** nos formulários de uma coluna, como o login e a senha nova.
- **Tamanho `p` (40px, na largura do texto):** na barra de uma página, na gaveta e no rodapé de uma janela.
- **`carregando`:** sempre que a ação espera uma resposta do servidor.

## Quando não usar

- Para uma ação de pouco peso, que fica no meio de outras (o "Esqueci a senha", o "Voltar"): use o **BotaoTexto**.
- Para uma ação só com ícone (fechar, recolher o menu): use o **BotaoIcone**, com o rótulo.
- Para um link dentro de um texto: use o **Link**.
- Para escolher entre opções (filtros, abas): use as **Abas** ou as **Opções**, e não uma fila de botões.
- Não desabilite o botão principal de um formulário para mostrar que falta algo: deixe clicar e mostre o erro no campo (CA-1.02 do login). O botão desabilitado não diz o que falta.

## Contexto e origem

Migrado do `sistema.css` (os componentes `botao`, `botao carregando` e `botao-p`), com as mesmas regras do botão do app e do site (decisão de 05/12/2026: um componente só para os dois produtos). Aparece no login e em todas as telas do sistema, do funil aos contratos. O raio de 4px vem do `--raio-botao`, os cantos quase retos das peças do H do logo.

## Anatomia

1. **O fundo:** azul da marca no `principal`, transparente com a borda de 1px no `contorno`.
2. **O ícone (opcional):** 20px, antes ou depois do texto, com 8px de distância.
3. **O texto:** Space Grotesk 600, 16px (14px no tamanho `p`).

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `variante` | `'principal' \| 'contorno'` | `'contorno'` | O peso da ação. O padrão é o contorno, para o principal ser sempre uma escolha. |
| `tamanho` | `'m' \| 'p'` | `'m'` | 48px na largura toda, ou 40px na largura do texto. |
| `icone` | `NomeDoIcone` | — | Um ícone antes do texto. |
| `iconeDepois` | `NomeDoIcone` | — | Um ícone depois do texto. |
| `carregando` | `boolean` | `false` | Mostra o `textoCarregando` com o ícone girando e trava o botão. |
| `textoCarregando` | `string` | o texto do botão | O que está acontecendo ("Entrando…"). |
| `href` | `string` | — | Vira um link com cara de botão. |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | Num formulário, o principal é `submit`. |

Aceita também as props do `<button>` (ou do `<a>`, com `href`), como `onClick`, `disabled` e `aria-*`.

## Estados

| Estado | Como fica |
|---|---|
| Normal | Como na anatomia. |
| Hover | O principal escurece (`--cor-destaque-hover`); o contorno ganha o fundo `--cor-card` e a borda mais escura. |
| Pressionado | Encolhe para 98%. |
| Foco pelo teclado | O contorno de 2px na `--cor-foco`, afastado 3px. |
| Desabilitado | Cinza (`--neutro-100` no fundo e `--neutro-500` no texto), com o cursor de proibido. |
| Carregando | Mantém a cor, troca o texto pelo `textoCarregando`, mostra o ícone girando e não aceita outro clique. |

## Acessibilidade

- É um `<button>` de verdade (ou um `<a>`, com `href`): funciona com Enter e Espaço e aparece na ordem do Tab.
- O `type` padrão é `button`, para um botão dentro de um formulário não enviar o formulário sem querer.
- Carregando, ele avisa com `aria-busy="true"` e fica `disabled`.
- O ícone é decorativo (`aria-hidden`): o nome do botão é sempre o texto.
- Contraste: o texto branco no azul da marca tem 8,57:1.
- Com o movimento reduzido no sistema, o ícone gira mais devagar.

## Texto

- Um verbo no infinitivo, que diz o que acontece: "Entrar", "Salvar a proposta", "Mudar a etapa". Nunca "OK", "Clique aqui" ou "Enviar" solto quando dá para dizer o quê.
- Carregando: o mesmo verbo no gerúndio, com reticências ("Entrando…", "Salvando…").

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-BOTAO.01 | um botão sem `variante` | ele aparece | ele é de contorno, para o principal ser sempre uma escolha |
| CA-BOTAO.02 | um botão dentro de um formulário, sem `type` | a pessoa clica | o formulário não é enviado (o `type` padrão é `button`) |
| CA-BOTAO.03 | um botão com `type="submit"` | a pessoa clica | o formulário é enviado |
| CA-BOTAO.04 | um botão `carregando` | a pessoa clica de novo | nada acontece: ele está `disabled`, com `aria-busy="true"` e o `textoCarregando` |
| CA-BOTAO.05 | um botão com `href` | ele aparece | ele é um link (`<a>`) com o mesmo visual, e não um `<button>` |
| CA-BOTAO.06 | um botão com ícone | o leitor de tela lê | o nome é só o texto, sem o ícone |
| CA-BOTAO.07 | um botão qualquer | a pessoa usa só o teclado | ela chega com o Tab e aciona com Enter ou Espaço |
| CA-BOTAO.08 | as variantes e os estados | a conferência de acessibilidade roda | não aparece nenhum problema |
