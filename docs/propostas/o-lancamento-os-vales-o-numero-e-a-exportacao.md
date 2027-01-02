# Proposta — três questões que a fatia 4 decide antes do primeiro pedido gravado, e a exportação do fechamento

- **Status:** **proposta. Não é ADR, não está no índice, não vale como decisão.**
- **Data:** 12/12/2026 · **entrou no repositório na R-21**
- **Nasce de:** uma conversa de 12/12/2026 do Rafael sobre a integração de caixa da Stebby e sobre
  sistemas brasileiros de retaguarda e frente de loja — conferida contra o repositório em `b77b5e5`
- **Só pode virar ADR depois de:** o gatilho do fim disparar; esta proposta não decide nada antes

> ⚠ **Quem escreveu esta proposta não é contador nem advogado.** O que ela diz sobre o PAT e sobre
> o vale-refeição é informação para decidir e para levar a quem é. **Nenhuma linha desta proposta é
> orientação fiscal, jurídica ou financeira.**

---

## 1. De onde vêm as três

A Stebby integra o caixa de quem aceita o benefício: o PDV identifica o cliente por um token,
consulta o saldo no instante, registra a venda pelos códigos cadastrados e concilia no fim. **Três
dessas peças este projeto já tem**, por decisão própria:

| A peça | Onde já está |
|---|---|
| consultar no instante, sem cache | ADR-034 (resposta congelada não vem de cache), ADR-087 (as condições do pedido), ADR-088 (a cotação) |
| mandar o identificador, nunca o valor | ADR-018: o item do pedido congela a seleção pela cotação do `catalog` |
| conciliar no fim | o fechamento de expediente, a função que vende o produto (`PRD.md`:9 e :39); as divergências de liquidação do `pagamento.md` |

**Três não têm decisão**, e as três tocam a primeira migration do `order` e o contrato da rota de
lançar, que a fatia 4 escreve (ADR-086, Decisão 4). Depois dela, mudar qualquer uma é migração de
dados em dois serviços. São as seções 2, 3 e 4. **E uma quarta peça é do fim do dia**, e não da
fatia 4: entregar o fechamento ao contador sem digitar de novo — a seção 5.

## 2. O lançamento repetido não pode criar dois pedidos

**O que existe.** A H4.5 exige um ato explícito de confirmação (`PRD.md`:206 e :207). Ele protege
contra o pedido criado ao preencher — não contra o mesmo ato chegando duas vezes: o toque duplo, a
rede do celular do balcão que cai depois de o servidor gravar e antes de a resposta voltar, a
segunda aba. **A ADR-057 não cobre isso:** ela decide a idempotência dos **consumidores de evento**
(a exceção à `processed_messages` da invariante 7), não de rota HTTP — e nem como critério ela
serviria: ela dispensa o registro só quando o efeito é *comparar* uma chave com o estado gravado,
*"e não quando o efeito é acrescentar"*, e *"sem consultar nada que registre que ela já passou"*
(:29 a :36). Criar um pedido é acrescentar. Nenhuma rota do repositório
recebe chave de idempotência; e os identificadores nascem no servidor, no agregado
(`UUID.randomUUID()` em `Produto`, `Categoria`, `Usuario`).

**As opções:**

| | O que é | O custo |
|---|---|---|
| **A** | O front gera o `id` do pedido antes do ato de confirmar, e a rota grava por ele. O mesmo `id` com o mesmo conteúdo devolve o pedido já gravado, com o mesmo corpo; o mesmo `id` com conteúdo diferente é recusado. O pedido gravado é o registro de que o lançamento já passou | o `id` passa a vir de fora: a rota valida o formato, e decide o que responde a um `id` que já existe em outra loja sem dizer que existe (a M7 do `catalogo.md` — a mesma regra que a ADR-088 §5 aplica num corpo). Com UUID aleatório, acertar o de outra loja é impraticável, mas a resposta tem de estar escrita |
| **B** | Um cabeçalho de chave de idempotência, com uma tabela que guarda a resposta por um prazo, como fazem os provedores de pagamento | uma tabela, um prazo de expiração e a resposta guardada — mais peças para o mesmo efeito da A |
| **C** | Só o botão desabilitado no front enquanto a chamada está no ar | não cobre a resposta perdida nem a segunda aba |

**O candidato:** a **A**, com a **C** junto — uma é a garantia, a outra é cortesia.

**E um cuidado que liga esta seção à 4.** Se o número do dia for tirado de uma sequência do banco
fora da transação do pedido, o lançamento recusado ou repetido gasta um número, e a cozinha vê um
*"#3"* que nunca chegou e vai procurar um pedido perdido. Um contador por loja e por dia, avançado
na mesma transação que grava o pedido, não deixa buraco. *A ADR pesa as duas formas.*

**Fora desta seção:** o pedido que chega pelo canal, no 7a. Lá a repetição é da mensagem do
webhook, que o V8 do `conversa.md` já manda processar de forma idempotente (:441). Esta proposta não decide
o caminho.

## 3. Os vales entre os métodos declarados

> **Decidida em 02/01/2027 (ADR-099).** O Rafael escolheu a **B**, um vale só, e dividiu o cartão em débito e crédito. O que segue é como a
> questão estava, e o candidato dela era a **A**. As outras duas questões do gatilho continuam abertas.

**O que existe.** O `merchant` aceita três métodos — `MetodoPagamento`: `DINHEIRO`, `CARTAO`,
`PIX` —, numa matriz por modalidade (`estabelecimento.md`, *"Modalidades e métodos aceitos"*). A
coluna é `VARCHAR(16)` (`V1__cria_estabelecimento.sql`:51); o contrato do `merchant` lista os três
(`contracts/openapi/merchant-service.json`:988 e :1099); o front os traduz no cadastro da loja.
**Nenhum documento cita vale-refeição nem vale-alimentação.**

**Por que importa para este produto.** A dor que o PRD escolheu é *"não saber, ao fim do
expediente, quanto entrou, por qual método, e com quem está o dinheiro"* (`PRD.md`:39). O vale
passado na maquininha da porta não está com o entregador, nem se comporta como o cartão: pelo
Decreto nº 12.712/2025, a taxa cobrada do estabelecimento tem teto de 3,6% e o repasse vem em até
15 dias corridos; o arranjo aberto tinha prazo em maio de 2026 para as operadoras com mais de 500
mil trabalhadores, a interoperabilidade entre bandeiras em novembro de 2026, e operadoras obtiveram
liminares em fevereiro de 2026 contra sanções por não estarem adaptadas. *O estado dessas regras muda: a ADR confere antes de citar.* Somado ao cartão, o
fechamento não deixa o comerciante conciliar com a operadora do vale.

**As opções:**

| | O que é | O custo |
|---|---|---|
| **A** | Dois valores, `VALE_REFEICAO` e `VALE_ALIMENTACAO` — a divisão do próprio PAT, refeição pronta e gênero alimentício. A loja declara na matriz o que aceita | o valor novo no `merchant`, no enum do `order`, no contrato e no cadastro do front; e no `metodoLiquidado` da `Liquidacao`, que hoje só tem `DINHEIRO`, `CARTAO`, `PIX` e `NAO_LIQUIDADO` (ADR-009:91; `pedido.md`:304), e nas fórmulas do fechamento por método, uma por método (`liquidacao.md`:141 a :143). `VALE_ALIMENTACAO` tem 16 caracteres: cabe na coluna, sem folga. Na tabela nova do `order`, a ADR escolhe a largura com folga; no `merchant`, a coluna só precisa crescer se um nome passar de 16 — `DEBITO` e `CREDITO` cabem |
| **B** | Um valor só, `VALE` | mais simples; o fechamento não separa as duas categorias |
| **C** | Nenhum: o vale entra como `CARTAO` | nenhum código; o fechamento mistura o que chega em prazos e taxas diferentes |

**O candidato:** a **A**. **Não é papel do produto fiscalizar** se um restaurante aceita
vale-alimentação: a matriz é o que a loja declara, como já é com o Pix.

**E a mesma razão alcança o cartão.** Se o vale sai do `CARTAO` porque chega em outro prazo e com
outra taxa, débito e crédito também costumam chegar: o débito em poucos dias, o crédito em semanas,
cada um com a taxa do contrato da loja com a credenciadora. A ADR pesa se `CARTAO` vira `DEBITO` e
`CREDITO`. O custo é diferente do vale: o vale é um valor **novo**, e o `CARTAO` já está gravado na
matriz das lojas que existem — dividi-lo pede uma migration no `merchant` que decida para onde vai
cada `CARTAO` gravado, ou que as duas formas convivam. *A divisão é do que a loja declara aceitar;
quanto cada maquininha cobra e em quantos dias paga é contrato da loja, e o produto não o guarda.*

**Nenhuma dessas divisões concilia sozinha.** O método declarado no pedido é o que a pessoa disse
que ia usar; o que pagou de fato é a liquidação, do marco 4, e os dois diferirem é o caso normal
(ADR-009). A conciliação com a operadora depende das duas, e do extrato dela.

**Fora desta seção:** cobrar o cartão de benefício por API, como a Stebby faz no caixa. Isso é
provedor de pagamento, com o `pagamento.md` e o marco 8.

## 4. O número do pedido num turno que atravessa as 04:00

**O que existe.** O `numeroSequencialNaLoja` reinicia a cada dia operacional (ADR-025, emenda da
P-7; `pedido.md`:42), e o dia operacional vira às 04:00 (ADR-025 §3). **Mas o expediente é o dia
operacional do início da faixa, não do instante** — a ADR-046, na emenda *"o turno que atravessa a
hora de corte"*, nasceu de um defeito em que usar o instante comia a abertura verdadeira (:218 a
:231). A
árvore do `Pedido` não guarda dia nenhum (`pedido.md`:26).

**O caso.** Uma loja das 22h às 06h. O pedido das 03:30 é do dia D; o das 04:30, pelo instante, é
do dia D+1 — e recomeça no *"#1"* com a fila ainda cheia dos pedidos de D, *"#1"* entre eles.

**E no marco 3 a fila acumula de qualquer jeito:** nenhum pedido termina com sucesso antes do marco 4
(ADR-086 §4, :72), então números de dias diferentes convivem na fila em qualquer opção. O que a
escolha decide é o caso que sobra: dois *"#1"* no mesmo turno.

**As opções:**

| | O que é | O custo |
|---|---|---|
| **A** | O número pertence ao **expediente**: o valor que o `merchant` já responde na rota `expediente-corrente` (G-C1), o mesmo que o `catalog` carimba; com a loja fechada, o da próxima abertura (ADR-049 §1). A ADR da fatia 4 escreve que o dia operacional da emenda da P-7 é o do expediente, não o do instante | o `order` passa a receber o dia operacional do `merchant`, como o `catalog` — a ADR-025 já o lista entre os que usam o dia (:40) —, e o título do §6 da ADR-046, *"continua com um consumidor só"*, ganha emenda, como o javadoc da `ExpedienteCorrenteResponse` (:9), *"O que o catalog precisa para carimbar, e nada mais"*; a regra do §6 vale igual: o `order` recebe e compara, nunca calcula. O `Pedido` ganha o campo, e a unicidade é por loja, expediente e número. Uma chamada interna a mais por lançamento. **E a loja sem horário fica sem resposta:** a rota responde 409 a ela (ADR-049 §5), e ela pode lançar pedido, porque a T01 não pede loja aberta |
| **B** | Pelo instante, como a emenda da P-7 se lê ao pé da letra | dois *"#1"* na mesma fila, toda madrugada, nas lojas que atravessam a hora de corte |
| **C** | Nunca reiniciar | o número deixa de ser curto, contra a decisão da P-7 |

**O candidato:** a **A**, com uma regra para a loja sem horário, que a ADR escreve sabendo o custo:
o `order` não calcula o dia (ADR-046 §6) e a rota responde 409 a essa loja (ADR-049 §5) — uma das
duas cede. A resposta do `expediente-corrente` não ganha
campo novo, e a operação não ganha o expediente: o javadoc da `ExpedienteCorrenteResponse` já recusa
duas respostas para a mesma pergunta.

**E a ADR-025 já recusou uma ideia vizinha.** Ela rejeitou *"Dia operacional = expediente"*, entre
outros motivos porque *"um pedido de balcão fora do horário não teria onde cair"* (:259 a :262). A A
não troca o dia operacional pelo expediente — usa o dia operacional do expediente —, e a ADR-049 dá
à loja fechada o da próxima abertura. **Mas herda a pergunta**, no caso que a ADR-049 não cobre: a
loja sem horário. A ADR da fatia 4 responde as duas juntas.

**A chamada a mais cria um modo de falha, e um só:** o 409 da loja sem horário, acima. Fora dele,
o lançamento já pergunta ao `merchant`, na hora e sem cache, as condições que a T01 congela, e a
falha é fechada — *"Em todos os três: falha fechada. Sem resposta, a operação é recusada"*
(ADR-034:94). Com o `merchant` fora do ar, o balcão já não lança; a terceira chamada acrescenta
latência ao mesmo serviço, não uma dependência. **E o
expediente não vem do front**, nem obtido na abertura da tela: o número congela no pedido, e o
`catalogo.md` já escreveu a regra para o carimbo — *"Data escolhida pelo cliente é data que decide,
errado"* —, com o `merchant` como o único lugar que calcula o dia operacional. *Se a latência pesar,
a ADR pode pesar uma rota que responda as condições e o expediente juntos — com o custo de duas
rotas respondendo o expediente.*

**E o lançamento com a loja fechada.** As guardas da T01 não pedem a loja aberta (`pedido.md`:128;
quem pede é a T02). O pedido tomado por telefone antes de abrir recebe, pela A, o número do
expediente que vai abrir — a fila de hoje começa por ele.

## 5. A exportação do fechamento

**O que existe.** O PRD já pede, na H7.2, um *"extrato exportável e enviável ao entregador"*
(`PRD.md`:274), no marco 6; o `liquidacao.md` §10 deixa o formato dele em aberto, *"é
apresentação"*, e põe o **fechamento de caixa da loja** — balcão e retirada juntos — num marco
próprio depois do 6, no `settlement-service`. **Nenhum documento fala em entregar o fechamento ao
contador** — e a proposta da emissão fiscal já conta com que o lojista tenha um (R4).

**Por que importa.** O comerciante de bairro deste produto não tem retaguarda: faz tudo pelo
celular (`PRD.md`:61 e :62, a Marli). O que um sistema de retaguarda faria por integração, aqui
cabe numa exportação — uma planilha e um documento para ler — que ele manda a quem fecha as contas
dele. **Uma API para sistemas de gestão não é candidata**: não há do outro lado quem a chame.
*Reaberta pela ADR-098: a pergunta volta no fim do marco 6, e até lá a exportação é o caminho.*

**O que a rodada que desenhar o formato pesa:**

- o formato — planilha (CSV) para quem soma, documento (PDF) para quem só lê;
- o que entra — o total por método, com os vales e o cartão separados como a seção 3 decidir, as
  taxas de entrega, os descontos, as devoluções;
- **o que não entra** — dado pessoal do cliente: o contador precisa de valores, não de nome,
  telefone nem endereço (ADR-013);
- que o arquivo sai do documento imutável do fechamento, e não de uma consulta nova, para que o
  exportado seja o mesmo que o comerciante conferiu.

*O extrato da H7.2 é do entregador, e o fechamento da loja é de outro marco; a exportação ao
contador pertence ao segundo, mas o formato nasce no primeiro. O gatilho pega o que vier antes.*

## 6. O que fica de fora, de propósito

- **Guardar saldo do cliente**, como a carteira da Stebby. A plataforma não é intermediária do
  dinheiro da entrega (`pagamento.md`:15 e :16), e guardar saldo de terceiros aproxima o negócio da
  regulação de instituição de pagamento. *Informação, não orientação jurídica.*
- **Cashback.** É um valor prometido, com saldo e validade — a mesma carteira por outro nome. *Juízo de
  quem escreveu.*
- **Frente de loja fiscal local** — TEF, pinpad, SAT. O documento fiscal é da H10.1, no marco 8, e
  a proposta da emissão fiscal já pesa onde mora o certificado.
- **A mensagem de pós-venda pelo WhatsApp.** Fora da janela de 24 horas, todo aviso proativo precisa
  de um template aprovado (`conversa.md`:272), e se paga: é do 7a. *O consentimento é juízo de quem
  escreveu, não fonte.*
- **Uma API para sistemas de gestão** do comerciante. A seção 5 diz por quê — *juízo de quem escreveu,
  sobre o comerciante da persona*. A ADR-098 a reabre no fim do marco 6.
- **Um código curto além do número do dia**, para a conferência entre cozinha, balcão e
  entregador. O número da P-7 já faz a conferência dentro da loja, e a via do entregador imprime
  nome e telefone de qualquer forma — o código não tiraria dado pessoal do papel.

## Gatilho escrito

**A primeira rodada que desenhar a fatia 4 da ADR-086, o `Pedido` no `order`.** Aí ela decide, antes
da primeira migration do `order` e do contrato da rota de lançar, as três questões desta proposta:
como o mesmo lançamento repetido não cria dois pedidos nem gasta número, se os vales entram entre os
métodos declarados — e se o cartão se divide em débito e crédito —, e a que dia pertence o número do
pedido num turno que atravessa a hora de corte.

**A primeira rodada que desenhar o formato do extrato exportável da H7.2, ou o fechamento de caixa
da loja do `liquidacao.md` §10 — o que vier antes.** Aí ela decide também a exportação do fechamento
da loja para o contador: o formato, o que entra por método, e que nenhum dado pessoal do cliente sai
nela.
