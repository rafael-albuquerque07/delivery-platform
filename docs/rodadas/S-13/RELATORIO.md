# S-13 — cada rodada deixa a sua linha de medidas

- **Aplicada em:** 28/12/2026 · **sobre:** `ce5f353` · **versão do pacote:** v1, com as trocas do `maos-s13.js`
- **Commits:** um só, o que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1, 0 e 1; razão 127 · 28 · 157; nenhum workflow vermelho.
- §2: os `maos-` por rodada são 1, 2, 3, 2, 3, 1, 0 e 2; nenhuma linha do razão espera por esta mudança.
- As dez linhas geradas foram conferidas contra cada relatório.

## O que mudou
- `docs/rodadas/MEDIDAS.md`, novo; o passo 12 e *"O relatório"* do `aplicar-rodada.md`; o item 1 do `revisor-de-diff.md`; `docs/rodadas/README.md`; emenda da ADR-084, com o índice; o cabeçalho do razão.
- Nenhum código, migration ou contêiner.

## Perguntas ao Rafael (28/12/2026)
| Pergunta | Resposta |
|---|---|
| Defeito anotado no razão ou numa ADR, mas em nenhum relatório, conta? | não: só conta o que nada no repositório registrava |
| O que é defeito? | o errado ou falso, e também a tela que confunde, engana ou trava quem usa, mesmo que o código faça o que foi pedido. Caso sem teste e limite aceito ficam de fora |
| O que é parada? | toda espera por ele, com uma pergunta ou várias; contam o comando devolvido e as versões que pararam, se o relatório as registra |
| "Entrou como veio?" pela regra do script ou pela do texto? | a do script: `v1` e nenhum `maos-` na pasta |
| Acrescentar a pipeline e quem aplica a quem achou o defeito? | sim |
| Onde contam os defeitos que a N-2 achou e outra rodada consertou? | na N-2; a linha dela separa os achados de 13/12 dos da passagem nova, e o que aparecer nas duas conta uma vez só, na de 13/12 |

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| 7 arquivos, 8 trocas, 1 novo | esses |
| dez linhas, com a R-23 e a R-24 | dez, mais a da S-13, à mão |
| razão sem mudança | sem mudança |

## Defeitos achados
Do `revisor-de-pacote`, todos no pacote, consertados pelo `maos-s13.js`:
- seis pontos da definição que duas pessoas contariam diferente: as perguntas acima;
- a linha *"no commit dela"*, que a rodada de medição não tem;
- *"as duas últimas contas"*, que podia incluir as perguntas;
- a razão de o defeito achado por pessoa pesar mais, que valia para todos;
- a coluna dos defeitos não dizia como se escreve.

**Fica como está:** a S-12 e as rodadas de antes da R-22 não têm linha.

## O razão
| | antes | depois |
|---|---|---|
| recorte estreito | 127 | 127 |
| segunda passada | 28 | 28 |
| numeradas | 157 | 157 |

## A linha desta rodada
| Rodada | Aplicada em | Versão | Entrou como veio? | Perguntas · paradas | Defeitos que tinham passado |
|---|---|---|---|---|---|
| S-13 | 28/12/2026 | v1 | não | 6 · 1 | zero |
