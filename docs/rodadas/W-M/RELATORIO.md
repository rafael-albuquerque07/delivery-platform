# W-M — as telas do cardápio, e o meio a meio

- **Aplicada em:** 28/12/2026 · **sobre:** `7f064c4` · **versão do pacote:** v1, com as trocas do `maos-wm.js` e do `maos-wm-2.js`
- **Commits:** `2f50272` (telas) e o commit que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1, 1, 4 e 1; razão 127 · 28 · 157; nenhum workflow vermelho. A `e13/` na raiz é sobra.
- §2: os onze esquemas do contrato existem, com os campos previstos; cinco linhas com a frase antiga; um `PUT` no `cardapio.ts`; seis `@PutMapping` e um `@GetMapping`.
- Vermelho: 18, os 17 do pacote e o teste 10 do `maos-wm.js`. Depois, 1: o teste 8 do `maos-wm-2.js`.
- Os seis passos do `frontend.yml`, verdes. Testes do front, antes e depois: 238 → 256.
- Busca da regra 15, com *"Para mudar os"*: uma linha, o corpo da ADR-079, que a emenda corrige.

## O que mudou
- `frontend/`: `FormulariosDeCorrigir`, `MeioAMeioDaSecao` e `modos.ts`, novos; `ProdutoAberto`, `CardapioPorSecao` e `NovoProduto`; as chamadas do `cardapio.ts`.
- `docs/`: emendas das ADRs 064, 067, 079, 093 e 094, com o índice; `premissas-do-front.md`; `marco-2.md`; a pergunta 5 da emissão fiscal; as linhas 57, 58 e 110 do razão.

## Perguntas ao Rafael (28/12/2026)
| Pergunta | Resposta |
|---|---|
| O painel do meio a meio fica velho quando se publica ou se tira do ar um produto. Consertar? | sim, com o teste 10 do `MeioAMeioDaSecao` |
| Contar que a borda com dois preços soma o maior? | sim |
| Trocar as duas frases que ficam falsas com um sabor fora da mistura? | sim |
| A ADR-067 §3 pede URL para formulário com mais de um campo. E o de corrigir? | fica no lugar, e a emenda da ADR-067 diz por quê |
| As seções não carregam, e o "Corrigir" do produto não tem como fechar. Pôr o Cancelar? | sim, com o teste 8 do `FormulariosDeCorrigir` |

**Pedido dele, com o pacote:** na ADR-094, "(escolha da rodada)" virou "(confirmado pelo Rafael, 28/12/2026)" na frase da borda esgotada.

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| `testes`: 2 novos, 3 trocas; `codigo`: 3 novos, 40 trocas em 7 arquivos | essas |
| `docs`: 10 arquivos, 30 trocas (31 com o pedido do Rafael) | 10 e 33: mais duas no `premissas-do-front.md` |
| 254 testes | 256, pelos dois das perguntas |
| M1: `FormulariosDeCorrigir` 4 · M2: 7 | esses |
| M3, M4, M5: `MeioAMeioDaSecao` 3, 4 e 5 | esses |
| M6: só o 7 | o 7 e o 10: o teste novo lê a mesma frase, e a previsão não foi atualizada |
| M7, do `maos-wm.js`: o 10 | esse |

## Defeitos achados
- **Do `revisor-de-pacote`:** no `premissas-do-front.md`, a frase antiga partida em duas linhas, que a busca do pacote não via, e a coluna que ainda pedia a tela da edição; na emenda da ADR-067, a citação do §6, que era da ADR-079 §2. Consertados. O §9 ganhou o `--force-recreate` do `passagem-humana.md`.
- **Do `revisor-de-diff`:** os dois das últimas perguntas. O que o `maos-wm-2.js` mudou veio depois da leitura dele, e foi conferido só pelos seis passos.
- **Ficam como estão:** numa loja com mais de 100 produtos, o sabor além do centésimo não tem caixa para sair da mistura; a dica dos que não combinam fala só de tamanho, e a diferença pode ser de outro grupo obrigatório; quem não tem `ALTERAR_PRODUTO` não vê quais combinam, embora o servidor deixe ler.
- O teste 2 do `FormulariosDeCorrigir` usa uma frase de recusa que o servidor não diz mais. Ele só prova que a frase aparece como veio.

## O razão
| | antes | depois |
|---|---|---|
| recorte estreito | 127 | 127 |
| segunda passada | 28 | 28 |
| numeradas | 157 | 157 |
