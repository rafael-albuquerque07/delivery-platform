# ADR-099 — A maquininha em duas etapas: registrada à mão, e depois ligada ao sistema

- **Status:** aceita
- **Data:** 02/01/2027
- **Rodada:** R-29
- **Relacionada:** ADR-009 (o declarado e o liquidado — emendada por esta), ADR-086 (as fatias do marco 3 — emendada), ADR-091 (o que a venda espera — emendada), ADR-095 (encerrar é um
  toque — emendada), ADR-098 (as integrações próprias — emendada), ADR-013, ADR-023 (quem fala com o provedor), ADR-030 (a devolução);
  PRD H5.1, H5.5 e H5.6

## Contexto

**Nenhum marco tratava da maquininha ligada ao sistema.** O registro à mão já era do marco 4 (H5.1; ADR-091, emenda de 28/12/2026), com um valor
só, `CARTAO`. A R-28 a tirou da lista de integrações da ADR-098, porque a ligação não tinha marco. **O Rafael pediu esta rodada em 02/01/2027.**

**Há dois jeitos de usá-la:**

- **à mão:** o atendente digita o valor na maquininha, o cliente paga, e o atendente registra no sistema. Serve a qualquer maquininha;
- **ligada:** o sistema manda o valor para a maquininha, e o provedor avisa o resultado. Ninguém digita duas vezes.

**O que se leu em 02/01/2027**, e que a rodada de construir relê:

| | Mercado Pago Point | Stone Connect |
|---|---|---|
| Como o valor chega | por API, com a maquininha no modo `PDV` ([configurar](https://www.mercadopago.com.br/developers/pt/docs/mp-point/configure-terminal)) | por API; aparece numa lista, ou vai direto para ela ([criar pedido](https://connect-stone.stone.com.br/reference/criar-pedido)) |
| Como se sabe o resultado | aviso `order.processed`, e outros para recusada, cancelada e expirada ([notificações](https://www.mercadopago.com.br/developers/pt/docs/mp-point/notifications)) | aviso `charge.paid` ([operações](https://connect-stone.stone.com.br/docs/opera%C3%A7%C3%B5es)) |
| Ambiente de teste | sim, com credenciais de teste | *"Hoje ainda não oferecemos um ambiente de teste para integração."* |
| Para entrar | a loja autoriza a conta dela | homologação no programa de parceiros |
| Na entrega | não se achou | a lista *"funciona bem"* para delivery ([ajuda](https://ajuda.stone.com.br/connect-20/connect-20)) |

**O que o aviso traz:** no exemplo do Mercado Pago, débito ou crédito e a bandeira (`debit_card`, `debvisa`). Na Stone, a página lida não diz.
**Não se achou, nas páginas lidas,** o custo de integrar, nem o código de autorização no aviso.

## Decisão

*As três primeiras são do Rafael, de 02/01/2027, escolhidas entre opções. São dele também o vale único, a loja do piloto, o momento da troca e o aviso
que chega depois do registro à mão. O resto do detalhe é da rodada.*

### 1. À mão no marco 4, e ligada no marco 8

**No marco 4**, o toque da ADR-095 registra o cartão como registra o dinheiro. O registro é confirmado na hora, porque a pessoa viu a maquininha
aprovar. O número do comprovante pode ser anotado, e nunca é obrigatório.

**No marco 8**, a loja pode ligar a maquininha dela, ao lado da nota, e quem não ligar continua à mão. **Não segura a primeira venda** (ADR-091),
porque **a loja do piloto é do Simples Nacional ou MEI**: as Consequências dizem por quê.

### 2. Débito, crédito e vale, cada um no seu botão

Os valores `DEBITO`, `CREDITO` e `VALE` tomam o lugar do `CARTAO`, no que a loja aceita, no que o cliente declara e no que foi pago. Cada loja
mostra só os que aceita, por modalidade. **O vale é um só:** refeição e alimentação não se separam.

Isto responde à segunda das três questões da proposta `o-lancamento-os-vales-o-numero-e-a-exportacao.md`, §3. Entra na rodada de antes da fatia 4,
com o consumo no local (ADR-096): no `merchant`, no contrato dele e nas telas de cadastro e de configurar. Por migration, a loja que hoje aceita
`CARTAO` passa a aceitar débito e crédito.

### 3. O primeiro provedor é o da maquininha da loja do piloto

O `payment-service` fala com o provedor por uma porta, como no Pix (ADR-023), e trocar de provedor é trocar um adaptador. A escolha se faz com uma
loja de verdade na frente.

### 4. Ligada, quem confirma é o provedor

- o toque **manda o valor**, e não encerra: o pedido só se conclui com o aviso de aprovado. Cartão recusado é comum, e encerrar antes entregaria
  um pedido não pago. *No Pix é diferente, e continua:* a liquidação nasce com a cobrança, e não impede concluir;
- **recusado, cancelado ou sem resposta**, o pedido continua aberto, com o motivo à vista, e dá para tentar de novo, trocar a forma ou registrar
  à mão;
- **registrado à mão e avisado depois**, a mesma operação conta uma vez só. Se o pedido foi pago de outra forma, ou o cartão passou de novo, são dois
  pagamentos: registram-se os dois, e a devolução devida ao cliente, como no Pix (ADR-030; `pagamento.md`, `LIQUIDACAO_DUPLICADA`);
- **o dinheiro cai na conta da loja no provedor**, como no Pix e no cartão online (ADR-091). A plataforma não toca nele;
- **nenhum número de cartão se guarda** (ADR-013): só o código que o provedor dá à operação.

## Consequências

**À mão, o valor digitado na maquininha pode ser outro**, e o sistema não tem como saber. O que ajuda é a soma por forma, para o dono comparar com
o extrato da maquininha. O produto não lê esse extrato: conciliar com a operadora está fora do PRD (§7).

**A soma por forma só cobre a loja inteira quando o caixa dela existir.** O fechamento do marco 6 soma o que passou por entregador, e a mesa e o
balcão esperam a linha 160 do razão.

**A nota pode pedir a maquininha ligada, e isso limita que loja se atende antes dela.** Em Pernambuco, a emissão do comprovante do cartão, *"ou outro
instrumento de pagamento eletrônico"*, tem de estar
*"vinculada à emissão da NFC-e correspondente, mediante interligação com o programa emissor do documento fiscal"* (Decreto 44.650/2017, art. 149-A,
no [Perguntas e Respostas da Sefaz-PE](https://www.sefaz.pe.gov.br/Legislacao/Tributaria/Documents/Legislacao/Informativos%20Fiscais/NFC-e%20-%20NOTA%20FISCAL%20CONSUMIDOR%20ELETR%C3%94NICA.pdf),
item 1.6). O mesmo item dispensa:

- quem é do Simples Nacional, e o MEI;
- a entrega em casa, se a maquininha for usada só nela e imprimir o nome e o endereço da loja no comprovante;
- a venda fora do estabelecimento.

**Uma loja do Simples pode usar o registro à mão. A que não é do Simples, e recebe no balcão, na mesa ou na retirada (item 2.6), precisa da maquininha
ligada para emitir a nota.** *É leitura de quem escreveu, para levar ao contador: a capa do documento diz 10/08/2026, e a tabela de alterações dele para em 23/02/2026. Cada estado tem
a sua regra, e "outro instrumento" pode alcançar o Pix.*

**A credencial da loja no provedor é segredo**, e espera o lugar que a linha 118 do razão pede.

## Alternativas consideradas

**Ligada já no marco 4.** **Não escolhida pelo Rafael:** prende o marco a um provedor e atrasa a venda, e o registro à mão teria de existir do mesmo
jeito, para quando a internet cair.

**Ligada só se um lojista pedir.** **Não escolhida pelo Rafael.**

**Um botão só, "Cartão".** **Não escolhida pelo Rafael:** débito, crédito e vale costumam cair em dias e com taxas diferentes, e a soma junta não se
compara com o extrato.

**Dois vales, refeição e alimentação.** Era o candidato da proposta dos vales, e separaria os dois no fechamento. **Não escolhida pelo Rafael:** é mais um
botão no balcão.

**Guardar a taxa e o prazo de cada maquininha.** **Recusada pela rodada**, como a proposta dos vales já dizia: é contrato da loja com a operadora.

## O que esta ADR não decide

- **o que se declara quando o cliente só diz "cartão"**, antes de escolher débito ou crédito: a fatia 4 decide;
- **o Pix passado na maquininha**, e não pelo nosso QR: é vizinho da pergunta da linha 159 do razão, o toque em Pix sem cobrança criada, e a rodada do
  marco 4 responde as duas;
- **a quem pertence a cobrança de uma parte da conta da mesa**, que não é de um pedido só (ADR-096);
- **a maquininha na mão do entregador**, com o pedido de entrega, que só se encerra a partir do marco 6 (ADR-095);
- **devolver pela maquininha por ordem do sistema:** no marco 4, a loja devolve nela e o sistema registra, como `FORA_DO_SISTEMA` (ADR-030);
- **como se reconhece que o aviso e o registro à mão são a mesma operação.**

## Gatilho escrito

**A primeira rodada que desenhar a maquininha ligada, no marco 8.** Aí ela relê as fontes do Contexto, escolhe o provedor pela maquininha da loja
do piloto, confere a resposta do contador sobre a nota no estado dessa loja, e responde às quatro últimas questões da lista acima.
