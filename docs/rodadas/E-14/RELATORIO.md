# E-14 — a borda pelo maior preço

- **Aplicada em:** 27/12/2026, pelo relógio da máquina · **sobre:** `8192dad` · **versão do pacote:** v1, com as trocas do `maos-e14.js`
- **Commits:** `d44723e` (código) e o commit que traz esta pasta
- As respostas do Rafael trazem a data de 28/12/2026, e a emenda da ADR-094 as cita com ela, como na E-13.

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1, 1 e 0; razão 127 · 28 · 157; nenhum workflow vermelho. A `e13/` ainda estava na raiz, fora do git.
- §2: duas linhas com a frase antiga; o `MeioAMeioIT` não usa borda, e o controle acha.
- Vermelho: os dois previstos — `borda_pelo_maior_preco`, que esperava 80 e deu 78, e a frase do preço.
- Testes do `catalog`, antes e depois: 472 → 473, todos verdes. `contracts/` e `frontend/` não mudaram.
- Busca da regra 15: as três linhas previstas.

## O que mudou
- `catalog`: no meio a meio, a escolha da pizza inteira custa o maior preço, dita em um sabor ou nos dois; a frase do preço que não fica positivo diz como consertar.
- `docs/` e `CLAUDE.md`: emendas das ADRs 086 e 094, `catalogo.md`, `pedido.md`, o cabeçalho do razão, e a armadilha do `@Version`.
- Nenhum contêiner reconstruído.

## Perguntas ao Rafael (28/12/2026)
| Pergunta | Resposta |
|---|---|
| A borda com dois preços: o do sabor em que foi dita, ou o maior? (relatório da E-13) | sempre o maior; o adicional de uma metade segue o preço do sabor em que foi dito |
| A frase nova do preço, e a borda esgotada só no outro sabor? | confirmadas: a frase vale, e a borda esgotada no outro não muda o valor |

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| `testes`: 2 trocas em 2 arquivos; `codigo`: 5 em 2 | essas |
| `docs`: 5 arquivos, 8 trocas | 7 e 10: o `pedido.md` e o cabeçalho do razão, pelo `maos-e14.js` |
| M1: `borda_pelo_maior_preco` e `desconto_da_pizza_inteira` | esses |
| M2: `borda_pelo_maior_preco` e `adicional` | esses |
| M3: `desconto_da_pizza_inteira` | esse |
| M4: `borda_pelo_maior_preco`, `adicional` e `desconto` | esses |

## Defeitos achados
- **Do `revisor-de-pacote`:** nada que impeça. Três textos entraram pelo `maos-e14.js`: a opção que soma em um sabor e desconta no outro (valem as duas contas), a E-14 no cabeçalho do razão, e o aviso do `pedido.md`.
- **Do `revisor-de-diff`:** nada que mude código.
- **Sem teste, lido no código:** a borda esgotada só no outro sabor, que o Rafael confirmou; a borda que só um dos sabores tem; a mesma opção com sinais diferentes; e a borda na regra da mais cara (95).
- "Borda" de escolha única num sabor e de várias no outro: dita em um só, vale o preço daquele sabor. Já era assim na E-13.
- O `Status` da ADR-086 pula as emendas da E-12 e da E-13, que estão no corpo e no índice.

## O razão
| | antes | depois |
|---|---|---|
| recorte estreito | 127 | 127 |
| segunda passada | 28 | 28 |
| numeradas | 157 | 157 |
