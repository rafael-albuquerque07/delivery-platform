# ADR-095 — Encerrar o pedido é um toque, e o que ficou aberto aparece quando a loja fecha

- **Status:** aceita · **emendada em 02/01/2027**: o botão do cartão são três (R-29)
- **Data:** 30/12/2026
- **Rodada:** R-25
- **Relacionada:** ADR-009 (o método declarado e o liquidado), ADR-086 §4 (no marco 3 nenhum pedido termina com sucesso),
  ADR-096 (a conta da mesa); `pedido.md` §3, §4 (I6) e §7; PRD H5.1 e H7.3

## Contexto

**O fechamento do dia soma o que foi registrado.** Um pedido entregue ao cliente e nunca encerrado no sistema é dinheiro que entrou
e não aparece na conta.

**Isso acontece na correria.** Em dezembro de 2026 o Rafael fotografou o painel de outro sistema de pedidos, numa loja do bairro, em
pleno movimento. Às 23h23 havia 28 pedidos prontos e não encerrados. Um deles estava pronto havia mais de uma hora, sem a forma de
pagamento registrada. *É uma foto, de uma loja e de uma noite: mostra que acontece, e não diz com que frequência nem por quê.*

O domínio já não deixa concluir sem liquidação (I6). **Falta que registrar seja tão rápido que ninguém deixe para depois.**

## Decisão

**Do Rafael, de 29/12/2026.** O detalhe de cada uma, onde está dito, é da rodada.

### 1. Um botão para cada forma de pagamento, e o toque encerra

O pedido que pode ser concluído mostra um botão por forma que a loja aceita naquela modalidade: Dinheiro, Cartão, Pix. **O toque
grava a liquidação e conclui o pedido, na mesma transação.** A forma que o cliente tinha declarado aparece em destaque, e não vem
escolhida: quem diz como foi pago é o toque.

Da rodada:

- **pagar em duas formas, outro valor e não recebido** ficam à parte, na mesma tela, e nunca são o toque rápido;
- **nenhuma transição nova.** Na retirada, o toque faz a T17, se ainda faltar, e a T24. Na entrega, a T19 ou a T22, com as guardas
  delas;
- **o Pix continua confirmado só pelo provedor.** A liquidação dele nasce com a cobrança, em `AGUARDANDO_CONFIRMACAO` (ADR-023,
  passo 4), e o toque não grava outra: conclui com a que existe, confirmada ou não. O `pedido.md` §7 diz isso da T19; esta ADR o
  estende à T22 e à T24.

### 2. Uma lista só, com tudo o que ficou aberto

Todos os pedidos da loja que não terminaram, de qualquer status e de qualquer dia, o mais antigo primeiro. Cada um mostra só o
que a tabela de transições permite no estado dele: os mesmos botões, o cancelar ou a tentativa frustrada. O pedido de mesa se
encerra pela conta (ADR-096). Abre a qualquer hora. **Quando a loja fecha pelo horário e sobra algum, o painel destaca quantos são.** Não
impede nada.

### 3. Entra no marco 4

É o marco da liquidação. No marco 3 os pedidos acumulam na fila, como a ADR-086 §4 já diz.

**No marco 4 o toque encerra a retirada e a conta da mesa.** O pedido de entrega só se conclui depois da T16, que pede entrega
atribuída (marco 5) e jornada aberta (marco 6): o toque o alcança a partir do marco 6. *O Rafael aceitou isso em 30/12/2026.*

O marco 5 entrega o despacho, e a T16 pede jornada aberta, que é do marco 6 (H7.1). A primeira rodada que desenhar o marco 5
resolve essa ordem.

## Consequências

**Um toque errado encerra o pedido com a forma errada**, e nenhuma transição sai de `ENTREGUE` nem de `RETIRADO`. O `Ajuste` corrige
valor, e não forma de pagamento. A pergunta tem gatilho abaixo.

**A lista mostra o esquecimento, e não o conserta.** Se ninguém a abrir, o pedido continua aberto e fora da conta.

## Alternativas consideradas

**Um botão só, que usa a forma declarada.** Mais rápido ainda. **Não escolhida pelo Rafael:** grava errado sempre que o cliente paga
de outro jeito, que a ADR-009 chama de caso normal.

**A lista sem o aviso.** **Não escolhida pelo Rafael:** alguém precisaria lembrar de abri-la.

**Encerrar sozinho depois de um tempo.** **Recusada pela rodada:** o sistema inventaria um pagamento que ninguém viu.

## Gatilho escrito

**A primeira rodada que desenhar o marco 4.** Aí ela decide como se corrige o toque errado, em que o pedido encerrou com a forma de
pagamento trocada, sem reabrir o pedido nem apagar o que foi registrado; e o que o toque em Pix faz quando não há
cobrança criada.

**A primeira rodada que desenhar o marco 5.** Ela resolve a ordem entre os dois marcos: o 5 entrega o despacho, e a T16 pede
jornada aberta, que é do marco 6 (H7.1).

## Emenda de 02/01/2027, R-29 — o botão do cartão são três

A Decisão 1 dá como exemplo *"Dinheiro, Cartão, Pix"*. Com a ADR-099, são Dinheiro, Débito, Crédito, Vale e Pix, e a loja mostra só os que
aceita. Registrado à mão, o toque encerra, como está escrito; na conta da mesa, registra a parte (ADR-096). **Com a maquininha ligada, no marco 8, o toque nas três manda o valor, e quem
encerra é o aviso de aprovado.**
