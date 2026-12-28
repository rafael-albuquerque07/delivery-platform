# R-24 — o critério do meio a meio se divide entre os marcos 2 e 3

- **Aplicada em:** 28/12/2026 · **sobre:** `67e9f72` · **versão do pacote:** v1, com as trocas do `maos-r24.js`
- **Commits:** um só, o que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1, 0 e 0; razão 127 · 28 · 157; nenhum workflow vermelho.
- §2: as sete linhas previstas; as linhas 27, 156 e 157 do razão não disparam.

## O que mudou
- `PRD.md` (H3.1): um critério virou dois. `marco-2.md`: a 3.1i só com a configuração, e a 3.1j anotada. `marco-3.md`: a 3.1j.
- Emenda da ADR-094, com o índice, e o cabeçalho do razão. Nenhum código, migration ou contêiner.

## Perguntas ao Rafael
Nenhuma na aplicação. A decisão veio com o pedido, em 28/12/2026: *"o critério 3.1i se divide. Configurar o meio a meio conta no marco 2; montar a pizza é o 3.1j, no marco 3. Na N-2, "sim" no 3.1i passa a valer como exercido inteiro."* A pasta `n2/` não foi tocada.

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| 6 arquivos, 12 trocas | esses |
| 14 linhas no `marco-2.md`, 15 no `marco-3.md` | essas |
| contam 10 no marco 2, e 14 no marco 3 | esses |
| razão sem mudança | sem mudança |

## Defeitos achados
Os dois primeiros são do `revisor-de-pacote`, consertados pelo `maos-r24.js`:
- a 3.1i perdia o `MeioAMeioIT` 1, o único que prova a média como padrão e lê a regra no banco;
- a emenda citava a decisão de 13/12/2026, de o marco 3 esperar o 1 e o 2, que não estava em `docs/`. Agora a emenda diz que ela fica escrita ali.

**Ficam como estão:**
- A folha que está em `n2/` não fala do 3.1i. O pacote descreve uma folha refeita, que não está no repositório, e ela não foi conferida.
- A 3.1j pede a regra à vista *"para quem compra"*. No marco 3, quem olha a tela de lançar é o atendente, e a emenda da W-M na ADR-094 põe essa metade também no 7a.
- A 3.1j não tem *Verificável* no PRD.
- Dois textos citam só a 3.1i, e servem também à 3.1j: o javadoc do `MeioAMeioIT` e o cabeçalho da ADR-094.

## O razão
| | antes | depois |
|---|---|---|
| recorte estreito | 127 | 127 |
| segunda passada | 28 | 28 |
| numeradas | 157 | 157 |
