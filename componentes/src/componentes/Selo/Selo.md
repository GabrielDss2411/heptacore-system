---
nome: Selo
titulo: Selo
categoria: base
situacao: pronto
origem: sistema.css · selo
atualizado: 07/12/2026
---

# Selo

A etapa ou o estado de um registro, em texto, com o marcador quadrado da planta: "Lead frio", "Proposta enviada", "Sem resposta".

## Para que serve

Para a pessoa ver de relance em que pé está um lead, um cliente, um projeto ou um contrato, nas listas, no funil, na gaveta e no painel, sempre com o mesmo selo (RN-4.06 dos leads).

## Quando usar

- **`inicio`, `meio`, `fim`:** a posição da etapa no funil, do azul claro ao escuro.
- **`ganho`:** o lead ganho, o contrato assinado.
- **`alerta`:** o que precisa de ação agora, tudo em vermelho (o lead sem resposta, RN-2.06).
- **`atencao`:** um risco menor, só com o marcador vermelho (o cliente com a saúde em atenção).
- **`neutro`:** o resto, como o perdido.

## Quando não usar

- Para uma ação: o selo não é clicável. Para filtrar, use as **Abas** ou o **CampoEscolha**.
- Para um número (a quantidade de leads de uma etapa): use o texto ou os **Números** (a migrar).
- Para uma frase longa: o selo tem uma linha só, sem quebra.

## Contexto e origem

Migrado do `sistema.css` (componente `selo`). Aparece no painel, no funil, nos leads, nos diagnósticos, nas propostas, nos clientes, nos projetos e nos contratos. O marcador quadrado é o nó da planta do manual da marca (o "nó quadrado de 8px nos cantos dos blocos"), em 6px. A cor nunca está sozinha: o texto diz a etapa.

## Anatomia

1. **O marcador:** um quadrado de 6px, na cor do tom.
2. **O texto:** 13px, escuro (vermelho no alerta).
3. **A caixa:** 28px de altura, borda de 1px, fundo branco (azul-claro no ganho), raio de 4px.

## Props

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `tom` | `'neutro' \| 'inicio' \| 'meio' \| 'fim' \| 'ganho' \| 'alerta' \| 'atencao'` | `'neutro'` | A cor do marcador (e da caixa, no ganho e no alerta). |
| `children` | `ReactNode` | — | O texto: a etapa ou o estado. Obrigatório. |

## Estados

O selo não tem estados de interação: ele não é clicável.

## Acessibilidade

- O sentido está no texto, e não na cor: quem não vê a cor lê "Sem resposta".
- O marcador é desenhado pelo CSS (`::before`) e não é lido.
- O texto vermelho do alerta (`--cor-erro`) tem 5,62:1 no branco.

## Texto

A etapa ou o estado, como aparece no funil, curto e sem verbo: "Diagnóstico marcado", "Proposta enviada", "Sem resposta". No perdido, o motivo vai junto: "Perdido · preço".

## Critérios de aceite

| Nº | Dado | Quando | Então |
|---|---|---|---|
| CA-SELO.01 | um selo sem `tom` | ele aparece | ele é neutro, sem classe de tom |
| CA-SELO.02 | um selo com um `tom` | ele aparece | ele ganha a classe do tom |
| CA-SELO.03 | um selo | o leitor de tela lê | ele lê só o texto, e o selo não é clicável |
| CA-SELO.04 | todos os tons | a conferência de acessibilidade roda | não aparece nenhum problema |
