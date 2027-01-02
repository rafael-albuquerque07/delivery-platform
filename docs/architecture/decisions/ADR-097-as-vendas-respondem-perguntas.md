# ADR-097 — As vendas respondem perguntas, e cada serviço conta o que é dele

- **Status:** aceita
- **Data:** 02/01/2027
- **Rodada:** R-27
- **Relacionada:** ADR-002 (um banco por serviço), ADR-009 (os valores do pedido), ADR-013 (o dado pessoal), ADR-025 (o dia da loja — emendada
  por esta), ADR-046 (quem calcula o dia), ADR-095 (encerrar é um toque),
  ADR-091 (vende-se completo), ADR-094 (a pizza de dois sabores), ADR-096 (a conta da mesa); PRD §2.1 e H7.4

## Contexto

**O PRD nomeia a dor e não a resolve.** O §2.1 diz que o comerciante não sabe quanto vendeu, e que a consequência é *"Decisão de compra e de
preço no escuro"*. A permissão de ver vendas existe desde a H2.1, e o dono já pode dá-la. **Nenhuma história cria a tela:** o
`secoes.ts` do painel a tem com `secao: null`.

O dado já está desenhado quase todo. O pedido congela item, preço e desconto, guarda a origem, o motivo do cancelamento e o que foi
pago. **Faltam duas coisas:** o pedido não diz o dia e a hora da loja em que nasceu, e o `catalog` guarda a disponibilidade de agora, e não a história dela. Quem marca *"acabou hoje"* apaga o que
estava antes.

## Decisão

> **Uma tela Vendas, no marco 6, que responde cinco perguntas do lojista.**

*A tela, as cinco perguntas e o marco são do Rafael, de 02/01/2027. Também são dele, do mesmo dia: a venda conta quando o pedido nasceu; o
que acabou aparece em vezes e horas; e o número dos clientes que pararam espera o advogado. O resto do detalhe é da rodada.*

| A pergunta | De onde vem |
|---|---|
| Quanto vendi, e como está contra a semana passada? | `order` |
| O que mais sai, e o que quase não sai? | `order`; `catalog`, os que não venderam nenhum |
| Em que dia e hora vendo mais? | `order` |
| O que deixei de vender? | `order`, os cancelados; `catalog`, o que acabou |
| Quantos clientes pararam de pedir? | `order` |

### 1. Venda é pedido concluído, e não é caixa

O valor é o `totalEfetivo` menos a gorjeta, e a taxa de entrega aparece separada. A taxa de serviço da mesa não entra. Contam as três
modalidades, **inclusive a mesa e o balcão**, que o fechamento do marco 6 não soma (H7.3). O que foi entregue e não foi pago entra na
venda, e a tela diz quanto falta receber: **quanto entrou é pergunta do fechamento**, e o do marco 6
só soma o que passou por entregador.

**A venda conta no dia e na hora em que o pedido nasceu**, e não na hora em que foi encerrado: o esquecido de sábado, encerrado na segunda,
é venda de sábado. O dia operacional e a hora da loja ficam gravados no pedido desde a fatia 4. O dia vem do `merchant`, que é quem o
calcula (ADR-046 §6): o `order` recebe e guarda.

O dia se compara com o mesmo dia da semana anterior, até a mesma hora; a semana e o mês, com os anteriores, até o mesmo ponto. Sem período
anterior, a tela diz que não há com o que comparar.

### 2. A pizza de dois sabores conta meia para cada um

Na quantidade e no valor. Contá-la inteira nos dois somaria mais pizzas do que a loja fez.

### 3. O que se deixou de vender não ganha valor inventado

O cancelado tem valor, e aparece por motivo. **O que acabou aparece em quantas vezes, com a hora em que acabou e a hora em que
voltou**, e sem uma conta de dinheiro perdido: ninguém sabe quantos pediriam. Não diz por quanto tempo com a loja aberta, porque nenhum
serviço guarda quando a loja esteve aberta.

### 4. O cliente que parou é um número, e não uma lista

A tela diz quantos pediam e pararam, sem nome nem telefone. **O número e a lista esperam o advogado** (`docs/operacao/revisao-juridica.md`,
3.2): chegar ao número já pede medir a frequência de cada pessoa, e é um uso novo do dado pessoal, fora das duas hipóteses de legítimo
interesse da ADR-013 §2. As outras quatro perguntas não esperam. Pedido anonimizado não entra na conta, e pedido sem telefone, comum na
mesa e no balcão, também não: a tela diz isso ao lado do número. Quantos pedidos fazem um cliente, e quantos dias
fazem um sumiço, a rodada de construir fixa.

### 5. Cada serviço responde o que é dele, e a tela junta

Duas leituras, uma no `order` e outra no `catalog`, sob a permissão de ver vendas, que o `catalog` passa a
reconhecer. **Nenhum banco de relatório e nenhum serviço novo.** A
ADR-002 já recusou o esquema de leitura compartilhado, e diz que, se doer, a resposta é um modelo de leitura com dono, em ADR própria.

### 6. O catálogo passa a guardar a história do que acabou

Cada mudança de disponibilidade, do produto e da opção, com o estado e a hora, e com a volta automática também. **Sem dizer quem marcou:** o
`catalog` não guarda dado pessoal, e isso é decisão da ADR-013.

**Entra no marco 6, com a tela.** Nenhuma loja usa o sistema antes do piloto, que a proposta `pronto-para-vender.md` sugere a partir desse marco, e por isso não se perde nada. Se alguma
usar antes, o gatilho abaixo a adianta.

## Consequências

**O marco 6 cresce em seis critérios**, e a primeira venda vem depois dele. O dos clientes que pararam só se constrói depois da resposta do
advogado, e não segura os outros.

**A loja de mesa e balcão passa a ver tudo o que vendeu**, mesmo que o fechamento de caixa dela continue para depois. Ver quanto vendeu não é
conferir quanto entrou: a pergunta da linha 160 do razão continua aberta.

**As contas dependem de o pedido ser encerrado.** O que fica aberto não é venda (ADR-095).

## Alternativas consideradas

**Deixar para depois da primeira venda.** **Não escolhida pelo Rafael.** O fechamento do dia é a hora em que o dono quer os números.

**Um serviço de relatórios, alimentado por eventos.** **Recusada pela rodada:** um serviço a mais para o que o `order` e o `catalog` já
respondem.

**Prever a venda com aprendizado de máquina desde já.** **Recusada pela rodada:** não há histórico. Tem gatilho.

**Mostrar lucro por produto, ou comparar com outras lojas.** **Recusadas pela rodada:** o sistema não sabe quanto a loja paga pelo que compra, e o dado de
uma loja não serve a outra.

## Gatilho escrito

**A primeira loja de verdade que usar o cardápio antes do marco 6.** Antes dela, o `catalog` passa a guardar a história da
disponibilidade: o que não se grava não se recupera.

**A primeira loja com seis meses de vendas no sistema.** Aí se decide se vale prever quanto comprar, ou quem está para parar de pedir, esta só
com a resposta do advogado, e se mede a previsão contra uma regra simples antes de usá-la.
