# E-13 — a pizza de dois sabores

- **Aplicada em:** 27/12/2026, pelo relógio da máquina · **sobre:** `2e90a94` · **versão do pacote:** v2, com as trocas do `maos-e13.js`
- **Commits:** `6f40745` (código) e o commit que traz esta pasta
- As respostas do Rafael trazem a data de 28/12/2026, e a ADR-094 as cita com ela. As datas do script vêm do `date`.

## O que se mediu
- §0: `main` igual ao `origin/main`; razão 126 · 28 · 155; nenhum workflow vermelho. §2: tudo como o pacote diz, e ninguém chama a cotação.
- Vermelho: `MeioAMeioIT` 10 de 10 — 404 no `PUT` e no `GET` que não existiam, 200 onde se esperava 409 — e 12 provocações do contrato.
- Contrato: nove `put` e o `get`; os três novos com `200+corpo 400 401 403 404`; os nove esquemas com os campos previstos.
- Testes, antes e depois: `catalog` 436 → 472; front 238 → 238, com os seis passos verdes. Só o `generated/catalog.ts` mudou.
- Busca da regra 15: as cinco linhas previstas.

## O que mudou
- `catalog`: a seção liga o meio a meio e escolhe a regra; o produto é a exceção; a cotação aceita o segundo sabor; a leitura diz quais combinam.
- `docs/`: ADR-094, emendas das ADRs 018, 086 e 088, domínio, PRD, marco 2, a proposta da foto e o razão.
- Consertado o que a E-12 deixou: o javadoc do `CategoriaDocumento` e a linha 27 do razão.
- Nenhum contêiner reconstruído, e nenhuma tela: o 3.1i fica em parte.

## Perguntas ao Rafael (28/12/2026)
| Pergunta | Resposta |
|---|---|
| O tamanho que um dos dois não tem: 409, como diz a ADR, ou 400, como fazia o código? | 409, com o nome dos dois, no grupo obrigatório de escolha única; se os dois têm e a escolha foi diferente, 400 |
| O desconto de uma escolha da pizza inteira, dito num sabor só? | vale inteiro, dito em um ou nos dois; quem não tem a opção não desconta nada. Tirar o queijo de uma metade segue valendo meio queijo |
| Acrescentar os testes de outra loja? | sim, dois |

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| `codigo`: 61 trocas em 20 arquivos | 64 em 20: três comentários que ficariam falsos |
| `docs`: 27 trocas em 11 arquivos | 29 em 11: a parcela +54 → +55 do razão, e o 409 sem lista no `catalogo.md` |
| `MeioAMeioTest` 12 e `MeioAMeioIT` 8 | 14 e 10 |
| front: 237 | 238: o caso que a E-12 acrescentou |
| M1: `desconto` e o novo da pizza inteira | esses, e o IT 8, instável |
| M2: `borda` e o novo da pizza inteira | esses |
| M3: `a_regra_da_secao`, `nao_combinam` e o IT 1 | esses |
| M4: `nao_combinam` | esse, e o IT 8, instável |
| M5: o IT 7 | esse, e o IT 8, instável |
| M6: os dois 404 dos `PUT` novos | esses, e o IT 8, instável |
| M7: o IT 8 | esse, pela mutação ou pela instabilidade: refeita depois do conserto, cai pela pizza tirada da mistura |
| M8, sem somar o desconto dito no outro: o novo da pizza inteira | esse |
| M9, sem o 409 novo: o do tamanho | esse |

## Defeitos achados
- **`MeioAMeioIT` 8 instável, do pacote:** as duas pizzas nasciam com a mesma `ordem`, e a listagem desempata pelo id, que é sorteado. Caiu também numa suíte do código limpo. Cada pizza ganhou a sua ordem, pelo `maos-e13-teste.js`; depois, 6 de 6 verdes.
- **Meu, no primeiro vermelho:** o caso 9 usava métodos que só nascem no código, e não compilou. Passou a ler o banco direto.
- **Do `revisor-de-pacote`:** os três pontos levados ao Rafael, e sete correções de texto.
- **Do `revisor-de-diff`:** nada que mude código. Oito trocas de texto, no `maos-e13-diff.js`.
- **Em aberto, para o Rafael:** a borda **cobrada** com preços diferentes custa conforme onde se marcou. Catupiry a 8 na Calabresa e a 10 no Camarão: dita na Calabresa, 8; no Camarão ou nas duas, 10. A ADR-094 (Decisão 6) registra que é assim.
- Dois adicionais de mesmo nome no mesmo produto são cobrados uma vez só no meio a meio. Raro.
- Sem teste: o preço mínimo no limite com o desconto somado no outro, e a forma recusada antes de ler produto. Lidos no código.
- O `CLAUDE.md` ainda diz que o `ProdutoDocumento` é o único com `@Version`; a `Categoria` também tem, desde a E-3b. O `conversa.md` não cita o segundo sabor.

## O razão
| | antes | depois |
|---|---|---|
| recorte estreito | 126 | 127 |
| segunda passada | 28 | 28 |
| numeradas | 155 | 157 |

A 156 e a 157 são os gatilhos da ADR-094.
