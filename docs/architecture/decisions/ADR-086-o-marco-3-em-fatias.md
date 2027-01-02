# ADR-086 — O marco 3 em fatias

- **Status:** aceita · **emendada em 18/11/2026**: a fatia 1 são duas consultas (M3-1) · **emendada em 22/11/2026**: a fatia 2 decidida (M3-2) · **emendada em 23/11/2026**: a fatia 3 decidida (M3-3) · **emendada em 12/12/2026**: a impressão entra no marco 3 (P-7) · **emendada em 27/12/2026**: a linha não guarda o preço da borda cobrada pelo outro sabor (E-14) · **emendada em 30/12/2026**: o consumo no local entra nas fatias, e a fatia 4 decide o aceite automático (R-25) · **emendada em 02/01/2027**: a fatia 4 grava desde o primeiro pedido o que as métricas vão ler (R-26) · **emendada em 02/01/2027**: o cartão vira débito, crédito e vale antes da fatia 4 (R-29)
- **Data:** 17/11/2026
- **Rodada:** P-5
- **Relacionada:** ADR-083 (a primeira porta do pedido é o painel), ADR-018 (a cotação), ADR-045 e
  ADR-054 (a credencial entre serviços), ADR-046 (o fechamento de expediente), ADR-081 §3 (evento
  sem consumidor), ADR-085 (as ideias de plataforma), ADR-011, emenda de 19/10/2026 (a permissão
  nova e o membro que já existia), o `pedido.md` e o `estabelecimento.md` §3

## Contexto

**O marco 3 é o primeiro com código no `order-service`.** O PRD §10 diz que ele entrega a H4.1, a
H4.4 e a H4.5, e a coluna é *"Receber e acompanhar pedidos numa tela"*. A P-4 mediu, em
17/11/2026, o que ele encontra:

| Fato | Reverifica com |
|---|---|
| O `order` tem um arquivo Java, a `*Application`, e nenhuma migration | `find backend/services/order-service/src/main -name "*.java"` e `find backend/services/order-service/src/main/resources/db/migration -name "*.sql"` |
| Não há contrato OpenAPI do `order` | `ls contracts/openapi/` |
| O `catalog` não tem rota interna; a cotação da ADR-018 não existe | `grep -rn 'Mapping("/internal' backend/services/catalog-service/src/main --include=*.java` — vazio; no `merchant`, o mesmo comando acha dois controladores |
| A `OperacaoDoEstabelecimentoPort` está declarada no `estabelecimento.md` e não tem código | `grep -rn "interface OperacaoDoEstabelecimentoPort" backend --include=*.java` — vazio; com `AutorizacaoComercialPort`, o mesmo comando acha uma |
| Dos sete eventos que o `order` consome no `contracts/eventos.md`, um é produzido: o `ExpedienteAlteradoV1` | `find backend/services -path "*/src/main/*" -name "*AlteradoV1.java"` — dois, o `ExpedienteAlteradoV1` e o `VinculoAlteradoV1` |
| `ENTREGUE` e `RETIRADO` exigem liquidação (I6), que é do marco 4 | `grep -n "^. I6 " docs/dominio/pedido.md` |

**E o Rafael tomou quatro decisões em 17/11/2026**, que esta ADR escreve: vizinhos primeiro;
evento só com consumidor; o alerta de pedido novo por consulta periódica; e o destino de três
gatilhos da ADR-085.

## Decisão

> **O marco 3 se constrói em sete fatias, nesta ordem. Os vizinhos nascem antes do `Pedido`, para
> que cada fatia tenha o que chamar quando nascer.**

1. **A operação da loja, no `merchant`.** Uma rota interna que responde o que a
   `OperacaoDoEstabelecimentoPort` do `estabelecimento.md` declara — se a loja está aberta, a
   operação, os métodos por modalidade, a política de troco, o pedido mínimo, o desconto de
   retirada — e a taxa da área para um endereço (a `DeliveryQuotePort` do `pedido.md`). Responde
   sobre o portador do token (ADR-045).
2. **A cotação, no `catalog`.** `POST /internal/catalog/quote`, como a ADR-018 a desenha: valida a
   seleção e precifica, e o pedido congela. **No marco 3, quem a chama tem portador** — o atendente
   —, então a contradição da ADR-054 não aparece aqui: ela continua aberta para o 7a. A permissão
   que a cotação exige, a rodada da cotação decide.
3. **A permissão de lançar pedido, no `merchant`.** Um valor novo do `Permissao`, que o
   `ADMINISTRADOR` recebe por `EnumSet.allOf`; o convite do front oferece; o `estabelecimento.md`
   a marca como acréscimo ao PRD, como a `CONFIGURAR_LOJA` e a `GERENCIAR_JORNADA`. A
   `CONFIGURAR_LOJA` não alcançou quem era membro antes dela (ADR-011, emenda de 19/10/2026); a
   rodada da permissão decide como a nova alcança.
4. **O `Pedido`, no `order`.** O agregado, os estados e as transições que não dependem de `PAGO`,
   de estoque, de entrega nem de liquidação — T01, T02, T07, T08, T09, T11, T13, T14, T15, T17,
   T18 e T25, pela leitura da P-4 —, as invariantes, o congelamento (§5 do `pedido.md`), a
   migration, **a rota de lançar** (H4.5), o contrato OpenAPI, e o `order` subindo na pilha. **A
   mutação no CI entra aqui** (ADR-085).
5. **A fila e as transições, no `order`.** A fila por status com o mais urgente primeiro, os
   subestados pelo tipo de operação, cancelar com causa, e a exibição para a produção (H4.1 e H4.4).
6. **As telas.** Lançar pedido com o total discriminado antes (H4.5), a fila com consulta periódica
   e alerta sonoro e visual (H4.1), e as ações de cada estado.
7. **A passagem humana do marco 3**, critério por critério, como a skill
   `metodo-delivery-platform` manda em `fechar-marco.md`.

### 2. Evento só com consumidor

O marco 3 não publica eventos do pedido. Cada um nasce na rodada em que o primeiro consumidor
ganha código, e o outbox do `order` com ele. A regra é a armadilha *"Vai escrever peça de
infraestrutura para um marco distante"* do `CLAUDE.md`, aplicada a evento pela ADR-081 §3.

### 3. O alerta é por consulta periódica

O painel pergunta à fila a cada poucos segundos; não há conexão aberta. O intervalo, a fatia 6
decide.

### 4. No marco 3, nenhum pedido termina com sucesso

`ENTREGUE` e `RETIRADO` exigem liquidação (I6), que é do marco 4. O pedido de entrega para em
`PRONTO`, e o de retirada em `AGUARDANDO_CLIENTE`. A H4.4 — nenhum estado sem saída — vale assim
mesmo: os dois têm o cancelamento (T18, T25). **A coluna do marco 3 é "receber e acompanhar", e é
isso que ele entrega.**

### 5. O destino das linhas do razão que disparam com o marco 3

| Linha | Destino |
|---|---|
| 5 | não dispara no marco 3 — o `order` não consome evento: a guarda da T02 é consulta |
| 22 | **lida na fatia 4**, com a ADR-046 na mão: é ela que decide entre as opções da ADR-046 |
| 33 | **paga na fatia 4** — o `order` sobe na pilha |
| 97 | **lida na fatia 4** — dispara só se o `order` ganhar consumidor no marco 3 |
| 119 | **rearmada**: o primeiro lojista pagante |
| 120 | **paga na fatia 4** |
| 121 | **rearmada** para o gatilho que o limite de taxa do gateway já tem: o primeiro ambiente exposto à internet, nas linhas 16 e 17 do razão (ADR-012 e ADR-044) |
| 122 | não dispara no marco 3 — sem consumidor no `order` |

## Consequências

**Cada fatia é uma rodada, ou mais.** O `order` nasce sem eventos e sem outbox, e o 7a os encontra
por fazer. A cotação nasce com portador, e o 7a reabre a ADR-054.

## Alternativas consideradas

**O pedido primeiro, com os vizinhos depois.** **Recusada pelo Rafael:** a T01 nasceria sem ter o
que chamar.

**Publicar os eventos desde já.** **Recusada:** evento sem consumidor.

**Aviso empurrado ao painel.** **Recusado:** exigiria decidir a conexão aberta atrás do gateway
antes de haver um pedido.

## Gatilho escrito

**O primeiro lojista pagante, para o histórico de alteração.** Aí nasce o histórico — quem, quando,
antes e depois —, que a ADR-085 esperava da T01.

## Emenda de 18/11/2026, M3-1 — a fatia 1 são duas consultas

A Decisão 1 punha métodos, troco, mínimo e desconto na resposta da `OperacaoDoEstabelecimentoPort`;
o `estabelecimento.md` a declara com `aberto`, `tipoDeOperacao` e `maxEntregasSimultaneas`. Por
decisão do Rafael, a operação responde o que a porta declara, e o que a T01 congela vem de uma
segunda consulta, sem cache (ADR-087). O corpo fica como está.

## Emenda de 22/11/2026, M3-2 — a fatia 2 decidida

A fatia 2 dizia *"`POST /internal/catalog/quote`"* e *"a permissão que a cotação exige, a rodada
da cotação decide"*. As duas ficaram decididas na ADR-088: o caminho é
`/internal/merchants/{estabelecimentoId}/catalog/quote`, e o vínculo ativo basta, sem permissão.
O corpo fica como está.

## Emenda de 23/11/2026, M3-3 — a fatia 3 decidida

A fatia 3 dizia que o valor novo do `Permissao` *"o `ADMINISTRADOR` recebe por `EnumSet.allOf`"* e
que *"a rodada da permissão decide como a nova alcança"*. Quem recebe o conjunto inteiro é o
**fundador**, na criação; e a nova, `LANCAR_PEDIDO`, alcança os fundadores que já existem — o
primeiro membro da loja, administrador, com as dez permissões anteriores à E-4 — pela
migration `V9`, junto com a `CONFIGURAR_LOJA` que faltava (ADR-011, emenda desta data). O corpo
fica como está.

## Emenda de 12/12/2026, P-7 — a impressão entra no marco 3

A fatia 6 ganha a impressão pela janela do navegador: a comanda da cozinha e a via do
entregador, por um botão no pedido, nas larguras de 58 e de 80 mm (PRD, H4.1, o segundo sub-item
da 4.1d). Uma **fatia 6b**, entre a 6 e a 7, imprime as mesmas vias numa térmica Bluetooth pelo
Chrome do Android — Web Bluetooth e comandos ESC/POS; no iPhone, só o navegador. Decisão do
Rafael, 20/11/2026. As vias saem dos dados do pedido; que rota os serve, a fatia 4 ou a 5 decide.
O corpo fica como está.

## Emenda de 27/12/2026, E-12 — a fatia 4 espera o meio a meio

Decisão do Rafael, de 27/12/2026: a pizza de dois sabores (PRD, H3.1) tem rodada própria **antes da fatia 4**, porque o
pedido congela itens e preços (ADR-093, Decisão 5). Antes dela vieram a edição da loja (ADR-092) e a do cardápio
(ADR-093). As fatias não mudam de número nem de conteúdo.

## Emenda de 27/12/2026, E-13 — o que as fatias herdam do meio a meio

O meio a meio está feito no `catalog` (ADR-094). **A fatia 4 congela `outrosSabores` e a `regraDoMeioAMeio`**, e **a tela
de lançar mostra a regra antes de fechar o pedido**, porque quem compra tem de sabê-la.

## Emenda de 27/12/2026, E-14 — a linha não guarda o preço da borda cobrada pelo outro sabor

**A fatia 4 herda mais um cuidado.** No meio a meio, a borda dita na Calabresa, onde custa 8, é cobrada a 10 se no Camarão ela
custa 10 (ADR-094, emenda desta data). A linha da cotação traz a opção com os 8, e o total com os 10. O desconto da pizza inteira
tem o mesmo efeito desde a E-13. **Guardar só as opções escolhidas não explica o preço depois**, e o pedido não volta ao catálogo
para o explicar (`pedido.md`, §5). A tela de lançar mostra o preço que a cotação devolveu, e não soma os acréscimos.

## Emenda de 30/12/2026, R-25 — o consumo no local entra nas fatias, e a fatia 4 decide o aceite automático

**O consumo no local** (ADR-096) entra no marco 3 por decisão do Rafael, e as fatias não mudam de número:

| Onde | O que entra |
|---|---|
| **antes da fatia 4** | a loja oferece o consumo no local e diz a taxa de serviço, no `merchant` e nas telas de cadastro e de configurar |
| **fatia 4** | o `Pedido` nasce com as três modalidades |
| **fatia 4b**, entre a 4 e a 5 | a conta da mesa, no `order`: abrir, somar pedidos, ler o total |
| **fatias 5, 6 e 6b** | a mesa na fila, a tela das mesas, e a mesa na comanda da cozinha |

**A conta não cabe antes da fatia 4**, porque é feita de pedidos. **O §4 continua valendo:** no marco 3 nenhum pedido termina com
sucesso, e a conta também não. Pagar e fechar a conta é do marco 4 (PRD, H5.4).

**Gatilho escrito:** a primeira rodada que desenhar a fatia 4. Aí ela decide se a loja pode ligar o **aceite automático**, em que o
pedido novo já entra confirmado. *O Rafael quer a opção; a decisão é da fatia 4.* O que ela precisa responder:

- **o `pedido.md` chama `CONFIRMADO` de ato humano.** Com a opção ligada, o ato é o de quem a ligou, e o registro diz isso;
- **a guarda da T02 continua:** com a loja fechada, o pedido espera uma pessoa;
- **o som e o destaque da H4.1 vão *"até alguém confirmar o pedido (T02)"*.** Sem esse toque, é preciso dizer quando o destaque sai;
- **o pedido que o atendente lança** (H4.5) hoje também espera a T02;
- **recusar deixa de ser possível:** depois do aceite, a saída é cancelar com motivo (T11).

## Emenda de 02/01/2027, R-26 — a fatia 4 grava desde o primeiro pedido o que as métricas vão ler

**O que não se grava no primeiro pedido não se reconstrói depois.** A fatia 4 guarda, em cada mudança
de estado, **a hora e quem a fez**: o cliente, uma pessoa da loja, com o usuário, ou o sistema. *Decisão do Rafael, de 02/01/2027.*

Isso responde quanto cada etapa demorou. Quantos pedidos passaram pelo canal sem ninguém intervir, que é a métrica do PRD §8.1, quem
responde é a conversa. As métricas do fechamento são do marco 6.

**Não é o histórico de alteração de preço e de cadastro**, que espera o primeiro lojista pagante (razão, linha 119).

## Emenda de 02/01/2027, R-29 — o cartão vira débito, crédito e vale antes da fatia 4

Na rodada de antes da fatia 4, a mesma do consumo no local, o `CARTAO` vira `DEBITO`, `CREDITO` e `VALE` (ADR-099): no `merchant`, no
contrato dele, nas telas de cadastro e de configurar e, por migration, nas lojas gravadas. **O `Pedido` da fatia 4 já nasce com as formas novas.**
*Decisão do Rafael, de 02/01/2027.*

**A fatia 4 decide também** o que se declara quando o cliente só diz "cartão".
