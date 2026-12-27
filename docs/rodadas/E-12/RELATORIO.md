# E-12 — o cardápio se corrige, e marcar o que acabou não é alterar

- **Aplicada em:** 27/12/2026 · **sobre:** `e4532eb` · **versão do pacote:** v1, com as trocas do `maos-e12.js`
- **Commits:** `5597360` (código) e o commit que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; razão 125 · 28 · 154; os 13 workflows verdes. O `main` tinha a W-L depois da E-11, como o Rafael avisou.
- §2: tudo como o pacote diz. Ensaio numa cópia à parte: os três passos com as contagens do pacote.
- Vermelho: `CorrecaoDoCardapioIT` 8 de 9 — 405 no `PUT` do produto, 404 no grupo, na opção e na seção, 403 na marcação —; 16 provocações do contrato; e os 2 testes da frase nova do preço zero.
- Contrato: sete `put`, os quatro novos com `200+corpo 400 401 403 404`; no `catalog`, 4 operações e 4 esquemas novos e as 2 marcações mudadas; no `merchant`, 6 linhas.
- Testes, antes e depois: `catalog` 401 → 436 (o "antes" é conta: 436 menos os 35 casos novos, 9 + 10 + 16); `merchant` 585 → 587; front 236 → 238, com os seis passos verdes.
- Busca da regra 15: as onze linhas previstas.

## O que mudou
- `catalog`: quatro `PUT` de correção; marcar aceita `MARCAR_DISPONIBILIDADE` ou `ALTERAR_PRODUTO`; duas frases de erro.
- `merchant`: a permissão nova e a `V11`.
- `frontend/`: tipos gerados, menu, rótulos do convite, e "Ver o cardápio" marcada junto.
- `docs/`: ADR-093, emendas das ADRs 011, 064, 077 e 086, domínio, PRD, marco 2, premissas, a proposta da foto e o razão.
- Nenhum contêiner reconstruído: a `V11` e as rotas não estão na pilha local. **Nenhuma tela foi aberta num navegador nesta aplicação.**

## Perguntas ao Rafael (27/12/2026)
| Pergunta | Resposta |
|---|---|
| A frase do 404 da seção é escrita no tratador, e não tirada da exceção? | sim, com o mesmo texto |
| A frase do preço zero passa a servir a publicar e a corrigir? | sim: "«X» está com preço zero, e o cardápio não aceita preço zero; ponha o preço e tente de novo"; a citação da ADR-067 fica, porque é da data dela |
| Quem recebe só a de marcar não vê a lista. O que fazer? | no convite, marcar uma das quatro que mexem no cardápio marca `VER_PRODUTO` junto, se quem convida o tem; dá para desmarcar (ADR-093, Decisão 4) |
| O javadoc do `CategoriaDocumento.java` e a linha 27 do razão | ficam para a E-13, que os traz. **Até lá são falsos:** dizem que nada, ou só a rota de criar, grava a categoria |

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| `testes`: 5 trocas em 1 arquivo | 7 em 3: os dois testes da frase do preço zero |
| `codigo`: 36 trocas em 19 arquivos | 45 em 22: a frase, a caixa do convite e seu teste, e os comentários do revisor |
| `docs`: 13 arquivos, 37 trocas | 13 e 39: duas frases que ficariam falsas, na proposta da foto e nas premissas do front |
| front: 217 testes no pacote, 237 depois da W-L | 238, com o caso novo do convite |
| M1: `CorrecaoDoProdutoTest`, os 2 | esses |
| M2: `CorrecaoDoProdutoTest`, a opção esgotada | esse |
| M3: `CorrecaoDoCardapioIT` 8 | esse |
| M4: `CorrecaoDoCardapioIT` 8 e 6 provocações | esses sete |
| M5: `PermissaoDeMarcarIT`, os 2 | esses |
| M6, sem levar `VER_PRODUTO` junto: o caso novo do convite | esse |

## Defeitos achados
- **Do `revisor-de-pacote`:** os três pontos levados ao Rafael e sete textos falsos: cinco corrigidos pelo `maos-e12.js`, dois deixados para a E-13.
- **Do `revisor-de-diff`:** nada que mude código. Quatro correções de texto, em cinco arquivos, pelo `maos-e12-diff.js`.
- **Convite pendente:** quem aceitar um convite emitido antes da `V11` com `ALTERAR_PRODUTO` marca normalmente, mas não tem a `MARCAR_DISPONIBILIDADE` para oferecer. Ninguém perde acesso.
- **Sem teste na caixa do convite:** desmarcar a primeira mantém "Ver o cardápio"; "Ver" se desmarca; quem não a tem não a manda. Lido no código, não provado.
- **Sem teste na `V11`:** o membro suspenso, que ela inclui de propósito.
- `ProdutoAlteradoV1` está declarado nos documentos, e a correção não o emite; o motivo está só no javadoc do `CorrigirProdutoService`, sem linha no razão.
- Quem só tem `CRIAR_PRODUTO` cria a seção e não corrige o nome que acabou de digitar.
- Quem baixa o preço até a combinação sair de graça lê "ajuste os acréscimos negativos", quando a saída natural é subir o preço.
- Texto incompleto, não corrigido: o `catalogo.md` ainda atribui a conferência da seção só a quem cria, e as invariantes só a `publicar()`.

## O razão
| | antes | depois |
|---|---|---|
| recorte estreito | 125 | 126 |
| segunda passada | 28 | 28 |
| numeradas | 154 | 155 |

A 155 é o gatilho da ADR-093; a 106 passou a *"Sim"*, e está paga; a 58 perdeu o renomear.
