# E-15 — o teste da borda esgotada só no outro sabor

- **Aplicada em:** 28/12/2026 · **sobre:** `11a9bbd` · **versão do pacote:** v1, sem trocas
- **Commits:** um só, o que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1 e 0; razão 127 · 28 · 157; nenhum workflow vermelho. A `e13/` ainda estava na raiz, fora do git.
- O teste novo passou com o código de hoje: `MeioAMeioTest`, 16 verdes.
- Testes do `catalog`, antes e depois: 473 → 474, todos verdes, com a mutação já desfeita.

## O que mudou
- `MeioAMeioTest.java`: um teste, `borda_esgotada_so_no_outro`, e dois imports. Nenhum código de produção, documento ou contêiner.

## Perguntas ao Rafael
Nenhuma. O teste é pedido dele, e protege a regra que ele confirmou em 28/12/2026 (relatório da E-14).

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| 1 teste novo e 2 imports em 1 arquivo | esses |
| `MeioAMeioTest`: 16 casos verdes | 16 |
| M1 derruba só `borda_esgotada_so_no_outro`: espera 80, vem 78 | esse, com 78; rodada com `--tests "*MeioAMeioTest"` |
| suíte do `catalog`: 474 verdes | 474 |

## Defeitos achados
- **Do `revisor-de-pacote`:** nada que impeça. A emenda da E-14 na ADR-094 ainda diz "(escolha da rodada)" para a borda esgotada no outro sabor, que o Rafael confirmou; esta rodada não muda documento.
- **Do `revisor-de-diff`:** nada que impeça.
- Da lista "Sem teste, lido no código" da E-14, este caso saiu. Os outros três continuam: a borda que só um dos sabores tem, a mesma opção com sinais diferentes, e a borda na regra da mais cara.

## O razão
| | antes | depois |
|---|---|---|
| recorte estreito | 127 | 127 |
| segunda passada | 28 | 28 |
| numeradas | 157 | 157 |
