# ADR-096 — A loja serve no local, e a mesa tem uma conta

- **Status:** aceita
- **Data:** 30/12/2026
- **Rodada:** R-25
- **Relacionada:** ADR-009 (os valores do pedido — emendada por esta), ADR-024 (o preço não varia por modalidade — emendada),
  ADR-028 (o pedido mínimo por modalidade — emendada), ADR-086 (as fatias do marco 3 — emendada), ADR-091 (vende-se completo), ADR-095 (encerrar
  é um toque); `pedido.md` §3 e §4; PRD H4.6 e H5.4

## Contexto

**O produto tinha duas modalidades, entrega e retirada.** A ADR-024 dizia: *"Não há consumo no local, não há comanda de mesa, não há
taxa de serviço."* A loja do bairro que também serve no local ficava com parte do movimento fora do sistema.

**Agora é a hora barata.** O `order` não tem código de pedido. No `merchant`, a modalidade é a chave de duas tabelas, das formas de
pagar e do pedido mínimo, e uma terceira chave não pede coluna nova.

## Decisão

**As decisões 1, 2 e 3 são do Rafael, de 29/12/2026**: os três serviços, a conta aberta com divisão e taxa de serviço, e o consumo no
local antes da fatia 4. O detalhe delas, e a 4 e a 5, são da rodada.

### 1. Três modalidades, e a loja escolhe quais

Entrega, retirada e consumo no local: uma, duas ou as três. O consumo no local tem as suas formas de pagamento. **Não tem endereço,
taxa de entrega, desconto de retirada nem pedido mínimo. O preço do cardápio é o mesmo** (ADR-024).

*Sem pedido mínimo porque ele é cobrado a cada pedido:* com um mínimo de R$ 20, a mesa que já pediu duas pizzas não conseguiria pedir
mais um refrigerante. Na matriz, a entrada dele é sempre zero (ADR-028, emenda desta data).

### 2. A mesa tem uma conta, com divisão e taxa de serviço

- **Cada vez que a mesa pede é um pedido novo**, com número, preço congelado e lugar na fila da cozinha. O total de um pedido não muda
  depois de recebido (I5): somar um item a um pedido que já está na cozinha quebraria essa regra.
- **A conta** é o conjunto dos pedidos da mesa que falta pagar. Uma mesa tem uma conta aberta por vez.
- **A taxa de serviço** é uma porcentagem que a loja define, e que nasce em zero. Incide sobre os pedidos não cancelados, aparece numa
  linha própria e pode sair da conta antes do pagamento, a pedido do cliente.
- **A divisão** reparte o total entre as pessoas, e a soma das partes é o total, até o centavo. Cada parte tem a sua forma de
  pagamento, pelo toque da ADR-095.
- **A conta fecha quando tudo foi registrado**, inclusive o não recebido, e os pedidos dela terminam juntos. É a I6, para a mesa.

### 3. Entra antes da fatia 4, no que cabe antes

| Quando | O quê |
|---|---|
| antes da fatia 4 | a loja oferece o consumo no local e diz a taxa de serviço |
| fatia 4 | o pedido nasce com as três modalidades |
| fatia 4b | a conta: abrir, somar, ler |
| fatias 5, 6 e 6b | a mesa na fila, na tela e na comanda da cozinha |
| marco 4 | dividir, receber e fechar a conta |

**A conta não cabe antes da fatia 4, porque é feita de pedidos.** O que cabe antes é a loja saber que serve no local.

### 4. A conta mora no `order-service`

Concluir um pedido exige a liquidação na mesma transação (`pedido.md` §1). Com a conta noutro serviço, fechar a mesa seria uma
transação entre dois bancos.

### 5. Quem lança é o atendente

O cliente da mesa não pede pelo WhatsApp nem por um código na mesa. O canal continua sendo de entrega e retirada.

**Não entram:** mapa de mesas, reserva, juntar mesas e trocar de mesa (PRD §7).

## Consequências

**O marco 3 cresce em quatro critérios, e o marco 4 em três.** A primeira venda espera os dois (ADR-091), e fica mais longe.

**O dinheiro da mesa não entra no fechamento do marco 6 como ele está desenhado.** Ele soma o que passou por entregador (PRD H7.3), e o
caixa da loja está depois do 6 (`liquidacao.md` §10). **Uma loja que vive de mesa e balcão fecharia o dia com a maior parte do
dinheiro de fora.** Tem gatilho abaixo.

**A taxa de serviço não é da plataforma, nem receita livre da loja.** A Lei 13.419/2017 deu ao art. 457, §3º, da CLT esta redação:
gorjeta é *"não só a importância espontaneamente dada pelo cliente ao empregado, como também o valor cobrado pela empresa, como
serviço ou adicional, a qualquer título, e destinado à distribuição aos empregados"*
([Planalto](https://planalto.gov.br/ccivil_03/_Ato2015-2018/2017/Lei/L13419.htm), lida em 29/12/2026). A mesma lei fala da nota e da
divisão entre os empregados, e **não se confirmou se esses outros parágrafos continuam valendo**. *É informação para levar ao contador,
e não parecer.*

**O que as rodadas de construir respondem:** os estados do pedido servido na mesa; como o pagamento da conta se reparte entre os
pedidos dela, sem perder centavo; o que acontece com o pedido cancelado depois de uma pessoa já ter pago a parte dela; o que acontece
se a mesa quer pagar com um pedido ainda na cozinha, e a loja em que se paga antes de comer; onde se registra o recebimento da taxa de serviço, que não é de pedido nenhum e
não pode virar `Devolucao`; e a que se liga a cobrança Pix de uma parte da conta, se a cobrança é de um pedido só (`pagamento.md`
§2 e B1).

## Alternativas consideradas

**Deixar o consumo no local de fora.** Era a recomendação de quem escreveu a rodada, porque a conta da mesa é um módulo novo antes da
primeira venda. **Não escolhida pelo Rafael:** a loja que oferece os três serviços precisa dos três.

**Só marcar a mesa no pedido, sem conta.** Bem menor: quem pede mais faz outro pedido e paga cada um. **Não escolhida pelo Rafael.**

**Um pedido só, que vai crescendo.** **Recusada pela rodada:** quebra a I5, e a cozinha não saberia o que é novo.

**Fazer depois da primeira venda.** **Não escolhida pelo Rafael:** mudar o pedido pronto custa mais.

## Gatilho escrito

**A primeira rodada que desenhar o marco 6.** Aí o Rafael decide se o fechamento de caixa da loja, com a mesa, o balcão e a retirada,
entra nesse marco ou continua depois dele.

**A primeira loja que for cobrar a taxa de serviço.** Antes dela, um contador responde como a taxa entra na nota, como se reparte
entre os empregados, e o que a loja precisa guardar disso.
