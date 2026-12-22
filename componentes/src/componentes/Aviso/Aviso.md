---
nome: Aviso
titulo: Aviso
categoria: base
situacao: pronto
origem: sistema.css · aviso
atualizado: 07/12/2026
---

# Aviso

A mensagem que vale para o formulário ou a página inteira: "E-mail ou senha incorretos", "Não deu para conectar".

## Para que serve

Para contar algo que não é de um campo só: um erro do servidor, um bloqueio, a falta de internet, ou uma informação que a pessoa precisa ler antes de seguir.

## Quando usar

- **`erro`:** o que impediu a ação (a senha errada, o bloqueio, a conexão). Ele é lido na hora pelo leitor de tela.
- **`informacao`:** algo para ler antes de agir, sem urgência.
- Em cima dos campos do formulário, pelo padrão do Mobbin (`1-descoberta/pesquisa/login.md`), para ser a primeira coisa que a pessoa vê.
- Um aviso por vez: se aparecer outro, ele substitui o anterior.

## Quando não usar

- Para o erro de um campo só ("Digite o seu e-mail"): o erro fica embaixo do campo, no **CampoRotulado**.
- Para confirmar que algo deu certo depois de uma ação ("Lead salvo"): use um aviso passageiro (o toast, ainda não existe).
- Para pedir uma decisão ("Apagar este lead?"): use a **Janela** de confirmação (a migrar).

## Contexto e origem

Migrado do `sistema.css` (componente `aviso`). Aparece no login (as credenciais, o bloqueio de 15 minutos e a conexão) e nos estados de erro do funil, dos leads, dos diagnósticos e das propostas. No protótipo, ele tinha 24px de margem embaixo; no React, quem usa decide o espaço.

## Anatomia

1. **O ícone:** 20px; vermelho no erro.
2. **O título:** 16px, 600, escuro: o que aconteceu.
3. **O texto:** 14px, `--cor-texto-paragrafo`: o que fazer agora.
4. **O link (opcional):** no fim, para a saída ("Criar uma senha nova").
5. **A caixa:** borda de 1px (vermelha no erro), fundo branco, raio de 4px.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `tipo` | `'informacao' \| 'erro'` | `'informacao'` | O peso e o anúncio para o leitor de tela. |
| `titulo` | `string` | — | O que aconteceu. Obrigatório. |
| `children` | `ReactNode` | — | O que fazer agora, com um Link opcional. |
| `icone` | `NomeDoIcone` | alerta ou informação | Troca o ícone padrão. |

## Estados

| Estado | Como fica |
|---|---|
| Informação | A borda cinza e o ícone de informação. |
| Erro | A borda e o ícone vermelhos. |

## Acessibilidade

- O erro tem `role="alert"`: o leitor de tela lê assim que ele aparece. A informação tem `role="status"`, lida sem interromper.
- Depois de um erro do servidor, leve o foco para o campo que a pessoa precisa corrigir (no login, a senha, CA-1.03).
- O erro não depende só da cor: tem o título e o ícone.

## Texto

- O título diz o que aconteceu, sem culpar a pessoa: "E-mail ou senha incorretos", e não "Você errou a senha".
- O texto diz o que fazer agora e o que continua igual: "Confira a sua internet e clique em Entrar de novo. O que você digitou continua aqui."

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-AVISO.01 | um aviso de erro | ele aparece | ele tem `role="alert"`, para ser lido na hora |
| CA-AVISO.02 | um aviso de informação | ele aparece | ele tem `role="status"`, sem interromper |
| CA-AVISO.03 | um aviso com título e texto | o leitor de tela lê | ele lê o título e depois o texto |
| CA-AVISO.04 | um aviso com `icone` | ele aparece | o ícone escolhido toma o lugar do padrão, sem ser lido |
| CA-AVISO.05 | os dois tipos | a conferência de acessibilidade roda | não aparece nenhum problema |
