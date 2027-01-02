# As medidas das rodadas

**Uma linha por rodada**, escrita no commit que traz a pasta dela (`aplicar-rodada.md`, passo 12): o da rodada ou, se ela for de
medição, o da que vem logo depois. Nasceu na S-13, em 28/12/2026, a pedido do Rafael.

## Como se conta

| Coluna | O que é |
|---|---|
| **Versão** | a versão do pacote que entrou |
| **Entrou como veio?** | **sim** só se for a `v1` e não houver nenhum `maos-` na pasta da rodada. Qualquer `maos-` é **não**, até o de um conserto de texto |
| **Perguntas · paradas** | as linhas da tabela *"Perguntas ao Rafael"* do relatório; e quantas vezes a rodada parou à espera dele, com uma pergunta ou com várias juntas. Contam o comando recusado que voltou para ele rodar e as versões que pararam, se o relatório as registra. Confirmação que veio junto do pedido não é parada |
| **Defeitos que tinham passado** | os que já estavam no `main` quando a rodada começou **e que nada no repositório registrava**: nem relatório, nem razão, nem ADR, nem documento. Para cada um: a rodada de origem, se der para saber, e quem achou — **pessoa**, revisor, teste, pipeline, quem escreve o pacote ou quem aplica. Escreve-se o número e, entre parênteses, cada um: `2 (E-11, pessoa; —, teste)`. **Zero** é resposta válida |

`—` é *não medido*. As paradas e os defeitos que tinham passado não foram reconstruídos para as rodadas de antes da S-13.

**Defeito** é o que se comporta errado, em código, teste ou script; a frase falsa num documento em vigor; e a tela que confunde,
engana ou trava quem usa, mesmo que o código faça o que foi pedido. **Não é defeito** o caso sem teste, nem o limite aceito.

**O defeito conta na rodada que o achou**, mesmo que outra o tenha consertado e registrado antes. É o caso da N-2, que ficou aberta
enquanto outras passaram na frente: a linha dela separa os achados de 13/12/2026 dos da passagem nova, e o que aparecer nas duas
conta uma vez só, na de 13/12.

*O Rafael fechou estas contas em 28/12/2026, na S-13.*

## Como se lê

**Nenhuma é meta.** Pacote que entra sem conserto porque ninguém o conferiu sai bem na conta e mal no `main`; pergunta que não se fez
economiza uma parada e pode custar uma decisão. **O defeito que uma pessoa achou é o que mais pesa:** nem teste, nem revisor, nem
pipeline o tinha apontado antes dela.

## As linhas

| Rodada | Aplicada em | Versão | Entrou como veio? | Perguntas · paradas | Defeitos que tinham passado |
|---|---|---|---|---|---|
| R-22 | 27/12/2026 | v2 | não | 5 · — | — |
| E-11 | 27/12/2026 | v1 | não | 5 · — | — |
| W-L | 27/12/2026 | v1 | não | 5 · — | — |
| E-12 | 27/12/2026 | v1 | não | 4 · — | — |
| E-13 | 27/12/2026 | v2 | não | 3 · — | — |
| E-14 | 27/12/2026 | v1 | não | 2 · — | — |
| E-15 | 28/12/2026 | v1 | sim | 0 · — | — |
| W-M | 28/12/2026 | v1 | não | 5 · — | — |
| R-23 | 28/12/2026 | v1 | não | 0 · — | — |
| R-24 | 28/12/2026 | v1 | não | 0 · — | — |
| S-13 | 28/12/2026 | v1 | não | 6 · 1 | zero |
| R-25 | 30/12/2026 | v1 | não | 4 · 1 | 2 (—, revisor; —, revisor) |
| R-26 | 02/01/2027 | v3 | não | 4 · 1 | 1 (W-F, revisor) |
| R-27 | 02/01/2027 | v1 | não | 4 · 1 | zero |
| R-28 | 02/01/2027 | v1 | não | 4 · 1 | zero |
| R-29 | 02/01/2027 | v1 | não | 4 · 1 | zero |
