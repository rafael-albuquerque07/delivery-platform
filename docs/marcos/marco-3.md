# Marco 3 — receber e acompanhar pedidos

**A coluna do PRD §10:** *"Receber e acompanhar pedidos numa tela, e somar a conta da mesa"* · **as histórias:** H4.1, H4.4,
H4.5 e H4.6, e os critérios da H1.3 e da H3.1 que entram no marco 3.

**Como esta tabela se lê:** a skill `metodo-delivery-platform`, em `fechar-marco.md`. A coluna
**fatias** diz que fatias da ADR-086 servem o critério; uma fatia que é **peça** dá ao critério uma
parte, e não o completa. Fatia 1 medida na M3-1, sobre `d4fb2ec` (ADR-087). Fatia 2 medida na M3-2, sobre `b275220` (ADR-088). Fatia 3 medida na M3-3, sobre `1172fee` (ADR-011, emenda; ADR-086, emenda).

**Estado:** 19 critérios; 1 anotado; 18 contam; nenhum completo; a fatia 1 é peça em 5 deles, a fatia 2 em 3, e a fatia 3 em 1.

| # | Critério | Fatias | Rota | Tela | Teste | Exercida |
|---|---|---|---|---|---|---|
| 4.1a | Fila por status, com o mais urgente primeiro | | — | — | — | — |
| 4.1b | Alerta sonoro e visual para pedido novo | | — | — | — | — |
| 4.1c | Subestados coerentes com o tipo de operação: na fila, em produção, finalizando (cozinha); separando, conferido, embalado (balcão) | 1 | — | — | peça (fatia 1): `OperacaoAtualControllerIT`, caso 1 — o tipo de operação | — |
| 4.1d | Impressão ou exibição do pedido para a produção | 5 · 6 · 6b | — | — | — | — |
| 4.4a | Todo cancelamento registra a causa | | — | — | — | — |
| 4.4b | Pedido pago que é cancelado dispara devolução do valor | *Entra a partir do marco 8* (ADR-030) — fora da conta | | | | |
| 4.4c | Pedido não pode ficar sem saída possível em nenhum estado | | — | — | — | — |
| 4.5a | O pedido lançado nasce pela mesma transição que o do canal — a T01 do `pedido.md` —, com as mesmas guardas: itens vendáveis, área atendida na entrega, invariantes de valor e regra do troco | 1 · 2 | — | — | peça (fatia 1): `CondicoesDoPedidoControllerIT`, casos 6 a 9 — a área atendida — e 5 — a regra do troco · peça (fatia 2): `CotacaoControllerIT`, casos 9 a 14 — os itens vendáveis | — |
| 4.5b | O pedido mínimo da modalidade vale também para o pedido lançado, sem aceite manual por cima dele (ADR-028 §4) | 1 | — | — | peça (fatia 1): `CondicoesDoPedidoControllerIT`, caso 5 — o mínimo da modalidade | — |
| 4.5c | Quem confirma é o atendente, por ato explícito no painel, no lugar do botão do cliente | | — | — | — | — |
| 4.5d | O total aparece discriminado antes de lançar — itens, taxa de entrega e desconto | 1 · 2 | — | — | peça (fatia 1): `CondicoesDoPedidoControllerIT`, casos 5, 6 e 10 — a taxa e o desconto · peça (fatia 2): `CotacaoControllerIT`, casos 1 a 3 — os itens, com as opções e os preços | — |
| 4.5e | O pedido entra na mesma fila do painel, com a origem `BALCAO` — a do que chegou por telefone e a do que chegou no balcão | | — | — | — | — |
| 4.5f | Lançar exige uma permissão própria, que nenhuma das permissões de H2.1 cobre | 3 | — | — | peça (fatia 3): `PermissaoDeLancarIT`, casos 1 a 5 — a permissão existe, o fundador a recebe, o convite a dá, a `V9` alcança quem já existia; e `ConvidarParaEquipe.test.tsx`, *"M3-3 · quem tem LANCAR_PEDIDO vê a caixa"* — a tela a oferece | — |
| 4.6a | A loja escolhe oferecer o consumo no local, ao lado da entrega e da retirada, com as formas de pagamento dele e a taxa de serviço, se cobrar | antes da 4 · 4 | — | — | — | — |
| 4.6b | O atendente abre a conta com o nome ou o número da mesa | 4b · 6 | — | — | — | — |
| 4.6c | Cada vez que a mesa pede é um pedido novo, somado à conta, e ele vai para a mesma fila da cozinha com a mesa à vista | 4 · 4b · 5 · 6 · 6b | — | — | — | — |
| 4.6d | A conta mostra, a qualquer hora, os pedidos, o subtotal, a taxa de serviço numa linha própria e o total | 4b · 6 | — | — | — | — |
| 1.3b | Endereço fora da área é recusado no momento do pedido, com mensagem clara | 1 | — | — | peça (fatia 1): `CondicoesDoPedidoControllerIT`, caso 8 — a não atendida, com a lista dos bairros | — |
| 3.1j | Montar a pizza de dois sabores que já estão no cardápio, num item só, com a regra de preço da loja aparecendo para quem compra (ADR-094) | 2 | — | — | peça (fatia 2, com o segundo sabor da E-13): `MeioAMeioIT`, casos 1 e 2 — o preço dos dois sabores num item, pela média e pela mais cara | — |
