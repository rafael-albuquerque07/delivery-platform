# W-L — as telas da loja, e o olho da senha

- **Aplicada em:** 27/12/2026 · **sobre:** `caf1d6e` · **versão do pacote:** v1, com as trocas do `maos-wl.js`
- **Commits:** `ec6b339` (código) e o commit que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1, 1 e 1; razão 125 · 28 · 154; os 13 workflows verdes.
- §2: nenhum `NAO EXISTE`, e os campos dos onze esquemas são os previstos — a P3 é verdadeira. Dois arquivos com os rótulos, dois campos de senha, `tela=1` com o controle achando.
- Vermelho: 15 casos em quatro arquivos (`BlocosDoCadastro` 12, `PainelPage` 2, `HorarioDaSemana` 1), e o `CampoDeSenha` não carrega; os 216 de antes, verdes.
- Verde: os seis passos, com **236** testes; antes da rodada, 216.
- Busca da regra 15: uma linha, a prevista (ADR-082:69).

## O que mudou
- `frontend/`: cinco blocos na Configuração da loja, o olho no login e no cadastro, os rótulos em `listasDaLoja.ts`; a recusa sai quando o campo muda, também no horário.
- `docs/`: emendas das ADRs 082, 090 e 092, e o índice; `premissas-do-front.md`; `marco-1.md`; o razão.
- Nenhum contêiner reconstruído: as cinco rotas novas respondem 404 na pilha local. **Nenhuma tela foi aberta num navegador nesta aplicação.**

## Perguntas ao Rafael (27/12/2026)
| Pergunta | Resposta |
|---|---|
| A senha mostrada se esconde ao enviar? | sim, o campo ouve o `submit` do formulário em que está; sem `key`, que tiraria o foco |
| Esconder o olho do Edge? | sim, no `index.css` |
| A recusa sai quando o campo muda (ADR-067 §5)? | sim, nos blocos e no horário |
| Reler o mínimo e o desconto a cada gravação das modalidades? | só quando uma modalidade entra ou sai |
| A data da troca do documento no fuso do aparelho? | aceita, e anotada aqui: só difere quando o aparelho e a loja estão em fusos diferentes |

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| `testes`: 3 trocas em 2 arquivos | 4 em 3: o caso do horário |
| `codigo`: 23 trocas em 9 arquivos | 25 em 11: o `index.css` e o `HorarioDaSemana.tsx` |
| `docs`: 17 trocas em 7 arquivos | 22 em 7: o `Status` das três ADRs, a linha 4 do razão e as 1.2a a 1.2d com a segunda tela |
| 12 vermelhos, 232 verdes | 15 e 236: os quatro casos novos |
| M1: `BlocosDoCadastro` 7 | esse |
| M2: `CampoDeSenha` 2 | o 2 e o 5, previsto antes de rodar: o 5 é novo, e o olho que envia também esconde |
| M3: `PainelPage` 20 | esse, e um caso do `ConvitePage`, instável |
| M4: `BlocosDoCadastro` 8 | esse, e o `PainelPage` 20, instável |
| M5: `BlocosDoCadastro` 1 e `PainelPage` 19 | esses dois |
| M6: `CampoDeSenha` 3 | esse |
| M7, sem o esconder no `submit`: `CampoDeSenha` 5 | esse |
| M8, `aoSalvar` sempre: `BlocosDoCadastro` 12 | esse |

## Defeitos achados
- **Teste instável, anterior à rodada:** o `PainelPage.test.tsx` zerava o dublê antes de desmontar a tela, e um efeito pendente caía nele. No `caf1d6e`, sem a W-L, caiu 1 de 8 execuções. Consertado pelo `maos-wl-teste.js`, na forma do `HorarioDaSemana.test.tsx`. Repetido depois: 15 de 15 verdes.
- **`ConvitePage.test.tsx`, "enquanto aceita sozinho…", também instável, e anterior:** caiu na M3, numa execução do código limpo e numa suíte. É corrida do teste, e não da tela: a frase aparece antes de o pedido sair, e soltar a resposta nesse intervalo não solta nada. O teste passou a esperar o pedido, pelo mesmo `maos-wl-teste.js`. Depois dos dois consertos, três suítes inteiras seguidas com 236 verdes.
- **Do `revisor-de-pacote`, em texto:** cinco correções, no `maos-wl.js`.
- **Do `revisor-de-diff`:** nada que mude código. A frase "só aí o servidor os muda" era falsa: o servidor zera o desconto em toda gravação sem retirada. Corrigida em três lugares pelo `maos-wl-diff.js`.
- **O que isso deixa na tela:** numa loja sem retirada que tenha desconto gravado, salvar só o tipo ou a forma de pagar zera o desconto no servidor, e a tela mostra o valor antigo até ser reaberta. O valor não vale nada ali.
- A comparação do que entra e sai usa o que esta aba leu: duas pessoas ao mesmo tempo podem salvar por cima, sem aviso. O que se digita durante a gravação se perde.
- Desmarcar todas as modalidades mostra os dois avisos de saída, e o servidor recusa. Um tipo de operação que a tela não conheça apareceria como "Produção".
- "Os pedidos que já saíram não mudam", nos Dados da loja, pode ser lido como "saíram para entrega".

## O razão
| | antes | depois |
|---|---|---|
| recorte estreito | 125 | 125 |
| segunda passada | 28 | 28 |
| numeradas | 154 | 154 |

A 116 passou a *"Sim"*, e está paga; a 4, a 117 e a 152 mudaram o que mostram.
