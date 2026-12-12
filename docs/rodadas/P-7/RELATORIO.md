# P-7 — a impressão: a comanda da cozinha e a via do entregador

- **Aplicada em:** 12/12/2026 · **sobre:** `1596b5c` · **versão do pacote:** v3
- **Commit:** um só — os seis arquivos e esta pasta

O `aplica-p7.js` desta pasta é o que rodou, com a linha do PRD já com as decisões abaixo. O
`maos-p7.js` fez a §3.2, a §3.3 e a §3.4, que o pacote mandava à mão.

## O que se mediu
- §0: só a v3 em `p7/`; controle da S-8 `1`, da M3-2 `2`; `Verificável` `13`; os 13 workflows
  verdes; razão 113 · 28 · 137
- §2, a primeira busca — *fala de imprimir o pedido*: o critério da 4.1d (`PRD.md`:180,
  `marco-3.md`:17); e, apoiando, o *"reimprimível"* da ADR-018 (:89, :113, :143) e a ADR-088:96
  (*"sem ninguém ter decidido como imprimi-la"*, a opção repetida no congelamento), que entrou depois
  do clone do pacote. *Sentido sem relação:* ADR-024:16, ADR-029:168, ADR-030:77, ADR-035 (a palavra
  *comanda*), ADR-040:108, ADR-041:156, ADR-051:43, ADR-084:116, `dividas.md`:313, `pagamento.md`:166,
  `metodo-das-rodadas.md`:8, :68 e :69, `passagem-humana.md`:9, :52 e :93, `PRD.md`:22
- §2, a segunda busca: `pedido.md`:26 e :417–420, ADR-025:39, :265 e :267; *sem relação:* ADR-006:77 e
  :156, ADR-043:170, ADR-058:18, `como-subir-local.md`:245, `conversa.md`:299 e a proposta fiscal:109
  (a numeração fiscal)
- a 4.1d no `marco-3.md`, com a coluna Fatias vazia; a ADR-086 termina na emenda da M3-3
- script: `ok: 3 arquivos, 5 trocas`; `Verificável` `14`; a H4.1 com 4 critérios por `grep "^- "`
  no recorte das linhas 173 a 183
- regra 15: só o sub-item da P-6 (`PRD.md`:181) e o corpo da ADR-025 (:268)
- razão depois: 113 · 28 · 137, igual
- passo 12, nesta pasta: `maquina=1`, `token=1`

## Perguntas ao Rafael
| Achado do revisor de pacote | Resposta |
|---|---|
| oito achados que mudam o que se faz: cinco de forma, três de conteúdo | decidir aqui e aplicar |
| o script datava a decisão com o dia de hoje, e o quadro não trazia as larguras, os campos nem o aviso fiscal | *"Decisão do Rafael, 20/11/2026: imprimir a comanda e a via do entregador. As larguras de 58 e 80 mm, os campos de cada via e o aviso "NÃO É DOCUMENTO FISCAL" são proposta da P-7, aceita em 12/12/2026."* |
| a emenda da ADR-086 dizia que as vias saem *"dos dados que o painel já lê"* e que o `order` não ganha rota, como decisão do Rafael | reescrever: *"As vias saem dos dados do pedido; que rota os serve, a fatia 4 ou a 5 decide."*, fora da frase da decisão |
| a via imprimia *"o total"*, e o que o entregador cobra é o `totalEfetivo` | *"o valor a cobrar (`totalEfetivo`)"* |
| a coluna Fatias da 4.1d: só *"6 · 6b"* omitia a fatia 5 da ADR-086 | `5 · 6 · 6b` |

As de forma, corrigidas na aplicação: a emenda da ADR-086 entrou depois da da M3-3, e a linha de
status a acompanha; as linhas 025 e 086 do índice na forma da 086; a ADR-088:96 classificada acima.

## Só para relatório
- a ADR-086:32 diz *"sete fatias"*; com a 6b são oito, e a emenda o diz por implicação
- o `Pedido` não tem `diaOperacional` na árvore, e o dia tem um dono só, o `merchant` (ADR-046 §6):
  a fatia 4 terá de perguntar; num turno que atravessa as 04:00 a numeração reinicia no meio do
  expediente, e dois *"#1"* podem estar na mesma fila
- a cópia em papel fica fora do alcance da exclusão de titular (ADR-013 §1 e §5); vale para a fatia 6.
  E os comandos ESC/POS da 6b não passam por `console.log`
- o §0 não conferia a M3-3 nem dizia o commit de partida
