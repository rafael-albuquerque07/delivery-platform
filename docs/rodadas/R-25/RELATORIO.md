# R-25 — encerrar com um toque, o aceite automático na fatia 4, e a conta da mesa

- **Aplicada em:** 30/12/2026 · **sobre:** `19eb529` · **versão do pacote:** v1, com o `maos-r25.js`
- **Commits:** um, o que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main` em `19eb529`; controles 1, 0 e 1; razão 127 · 28 · 157; a última execução de cada workflow do `main`, verde.
- §2: um arquivo Java em `order` e um em `settlement`, as duas `*Application`; a modalidade nas linhas 50 e 64 da `V1`. Nenhum gatilho disparou.
- Regra 15: treze linhas, as treze que o pacote lista, e todas ficam.

## O que mudou
- **Novas:** ADR-095 e ADR-096, no índice (noventa e três escritas). **Emendas:** ADRs 009, 024, 028 e 086.
- `PRD.md`, `marco-3.md` (19 critérios, 18 contam), `pedido.md`, `estabelecimento.md`, `liquidacao.md`, `catalogo.md`, `CLAUDE.md`, `README.md`, `dividas.md`.
- **`maos-r25.js`, 23 trocas em quatro arquivos do pacote:** as quatro respostas abaixo; os dois acréscimos do Rafael; as perguntas da taxa de
  serviço e da cobrança Pix dividida, na ADR-096; a custódia na H5.1; e as frases que a terceira modalidade deixaria falsas no `estabelecimento.md`,
  no `liquidacao.md`, na emenda da 024 e em duas linhas do PRD.

## Perguntas ao Rafael
| Pergunta | Resposta |
|---|---|
| A lista prometia encerrar e cancelar em todo pedido, e a tabela de transições não deixa | cada um mostra só o que o estado permite |
| O toque gravaria uma segunda liquidação do Pix (ADR-023, passo 4) | usa a que nasceu com a cobrança; sem cobrança, o marco 4 decide |
| No marco 4 o pedido de entrega não se conclui: a T16 pede o marco 5 e o 6 | aceito e escrito na ADR-095 e no PRD |
| A mesa quer pagar com pedido ainda na cozinha | a rodada de construir decide; está na ADR-096 |

**Dois acréscimos dele, durante a aplicação:** a loja em que se paga antes de comer, na ADR-096; e a ordem entre os marcos 5 e 6, na ADR-095, com
gatilho escrito e a linha 162 do razão.

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| 16 arquivos, 45 trocas | 16 arquivos, **49** trocas: quatro a mais, do `maos-` |
| contam 154 → 158; numeradas 157 → 161 | **159** e **162**, pela linha que o Rafael pediu |
| regra 15: treze linhas | treze |

## Defeitos achados
- **Do pacote, pelo `revisor-de-pacote`:** as três primeiras perguntas; as duas lacunas da conta da mesa; e as frases do `maos-r25.js`.
- **Já estavam no `main`, e ficam como estão:** o `liquidacao.md` §6 aponta o §9 para o fechamento de caixa da loja, e ele está no §10; e o
  mesmo §6 e a nota da H7.3 no PRD dizem que esse fechamento não tem dono, e o §10 diz que é do `settlement-service`.
- **Para o marco 4:** o aviso da lista depende de a loja fechar pelo horário, e só a abertura produz evento (`estabelecimento.md`; linha 22 do razão).
- **Não conferido:** o texto da CLT no Planalto, que o pacote diz ter lido em 29/12/2026.

## O razão
| | antes | depois |
|---|---|---|
| recorte · segunda passada · numeradas | 127 · 28 · 157 | 130 · 28 · 162 |

## A linha no `MEDIDAS.md`
| R-25 | 30/12/2026 | v1 | não | 4 · 1 | 2 (—, revisor; —, revisor) |
