# E-11 — a loja corrige o que o cadastro gravou (o back)

- **Aplicada em:** 27/12/2026 · **sobre:** `0351976` · **versão do pacote:** v1, com as trocas do `maos-e11.js`
- **Commits:** `458aca2` (código) e o commit que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1, 1, 0 e 9; razão 124 · 28 · 152; os 13 workflows verdes.
- §2: 4 `@PutMapping`, 4 `buscarPorId`, 3 linhas de `for update`, 14 tratadores, `size=1` com o controle achando; a rota `/settings` no gateway.
- Vermelho: `CadastroDaLojaIT` 13 de 13, com 404; `ContratoDeErrosIT` 31 provocações; `CriarEstabelecimentoIT` 2, **os dois com 500**: o nome longo e o fundo de troco. A P9 é verdadeira.
- Verde: 108 nas duas listas da §4; 87 nas duas classes de contrato e na de arquitetura.
- Contrato: dezoito operações sob `/settings`, as dez novas com `200+corpo 400 401 403` e o `put fuso-horario` com 409. Comparado por conteúdo, mudam só `IdentificacaoRequest` (três `maxLength`, `minLength` em 1) e `PoliticaDeTrocoRequest` (`maximum`).
- Front: os seis passos passam, com 216 testes; só o `merchant.ts` muda.
- Suíte do `merchant`: **585 verdes**. Antes, 519 — conta, e não medida: 585 menos os 66 casos novos (31 + 13 + 2 + 2 + 6 + 12).
- Busca da regra 15: cinco linhas, as previstas; a da ADR-092 está na :80, e não na :76. Foi feita em `docs/`, `contracts/`, `scripts/`, front, serviços, gateway, `CLAUDE.md`, `README.md` e as skills.

## O que mudou
- `backend/`: cinco sub-recursos de `/settings`, a `V10`, o `buscarParaAlterar` nas nove alterações da loja; `contracts/` e os tipos do front.
- `docs/`: ADR-092; emendas das ADRs 011, 025, 029 e 080; `estabelecimento.md`, `recuperacao-de-acesso.md`, `como-subir-local.md`, `marco-1.md` e o razão.
- Fora do git: a pausa da N-2, no relatório dela.

## Perguntas ao Rafael (27/12/2026)
| Pergunta | Resposta |
|---|---|
| Índice em `trocado_por`, que a ADR-013 §6 pede? | sim, na `V10` |
| Teto no fundo de troco? | sim, `@DecimalMax` do tamanho da coluna, nas duas rotas, com um teste em cada; não `@Digits` |
| `@Size(min = 1, …)`, para o `minLength` não cair a 0? | sim, nas duas rotas |
| O telefone muda sem histórico? | sim; o primeiro gatilho da ADR-092 passa a incluir a primeira loja que aceitar usar o produto |
| Sem retirada o desconto zera; pausada não é fechada; só o administrador vê o documento? | confirmadas |

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| `codigo`: 40 trocas em 19 arquivos | 43 em 19: dois do teto no cadastro, um javadoc |
| `docs`: 36 trocas em 11 arquivos | 37 em 11: a frase do `estabelecimento.md` sobre a `CONFIGURAR_LOJA` |
| `CadastroDaLojaIT` 12 casos; `CriarEstabelecimentoIT` 1 vermelho | 13 e 2, pelos casos do teto |
| M1: `AlteracaoConcorrenteIT`, o primeiro caso | esse, com a M12 |
| M2: a unidade, o caso 5 e os dois 403 do documento | esses quatro |
| M3: a unidade e o caso 7 | esses dois |
| M4: a unidade e o caso 3 | esses dois |
| M5: duas unidades e o caso 8 | esses três |

## Defeitos achados
- **Do pacote, no texto:** o documento da loja aparecia como "metade da prova"; a ADR-029 §3 diz que sozinho não prova nada. Corrigido em sete lugares, com "o expediente não se perde", falso para faixa mais curta que o salto do relógio, e duas frases que a rodada tornava falsas.
- **Do `revisor-de-diff`:** nenhum bloqueante. Quatro javadocs desatualizados, corrigidos pelo `maos-e11-diff.js` antes da suíte inteira.
- **De quem aplicou:** a primeira execução das mutações não valeu, porque o script não achou o Gradle; refeita com os resultados antigos apagados antes.
- **Sem teto no banco, lidos no código e não medidos:** pedido mínimo, desconto de retirada e taxa de entrega acima de `NUMERIC(19,2)` devem dar 500. Um expoente enorme e negativo passa pelo `@DecimalMax`.
- **O contrato arredonda o teto** para `1.0E17`; a frase do 400 do `troco` não cita o teto.
- **`PoliticaDeTrocoResponse` é nome de duas classes**, iguais hoje: um campo novo numa muda o esquema da outra.
- O endereço e o bairro longos não têm caso de teste. O histórico do documento sai sem paginação.
- O `ContratoDeErrosIT` lê uma constante do `CadastroDaLojaIT`, e rodando só deixa um servidor de teste aberto até o fim da JVM.
- `exclusao-de-titular.md`:36 não cita o documento da loja nem a `troca_de_documento`.
- `como-subir-local.md`: o comando de ressemear falha num banco ainda sem a `V10`.

## O razão
| | antes | depois |
|---|---|---|
| recorte estreito | 124 | 125 |
| segunda passada | 28 | 28 |
| numeradas | 152 | 154, sem falta e sem repetida |

A 148 passou a *"Disparou e não produziu nada"*.
