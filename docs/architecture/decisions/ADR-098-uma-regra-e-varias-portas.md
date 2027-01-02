# ADR-098 — Uma regra por trás, e várias portas na frente: MCP, API, webhook e integração própria

- **Status:** aceita · **emendada em 02/01/2027**: a maquininha ligada ganha marco (R-29)
- **Data:** 02/01/2027
- **Rodada:** R-28
- **Relacionada:** ADR-085 (as ideias de plataforma — emendada por esta), ADR-011 (a permissão por vínculo), ADR-013 (o dado pessoal),
  ADR-043 (o outbox), ADR-045 e ADR-054 (a credencial entre serviços), ADR-056 (o recurso de outra loja), ADR-097 (as vendas); a
  proposta `os-agentes-de-terceiros-e-o-canal.md`

## Contexto

A ADR-085 deixou *"API pública, webhooks de saída para terceiros, automações montadas pelo comerciante"* à espera do primeiro comerciante
que pedir. A proposta dos agentes deixou o agente do comerciante no mesmo lugar. E a `o-lancamento-os-vales-o-numero-e-a-exportacao.md` dizia que uma
API para sistemas de gestão não é candidata, porque o lojista manda uma planilha ao contador.

**O Rafael perguntou em 02/01/2027** se um conector MCP cobriria tudo o que o projeto já tem, e se serviria só a assistentes. Serve a
qualquer programa de IA que fale o padrão: *"an open-source standard for connecting AI applications to external systems"*
([MCP](https://modelcontextprotocol.io)). Para quem não usa IA, há portas melhores. **Ele pediu que as quatro fiquem atendidas.**

## Decisão

> **Toda porta nova chama a mesma regra, e quem é de fora age com a permissão que a loja deu. Nenhuma porta de terceiros se constrói agora.**

*As quatro portas são do Rafael, de 02/01/2027. As cinco regras, o alcance delas e não construir agora foram propostos a ele, e ele os confirmou
no mesmo dia. O detalhe é da rodada.*

### 1. As quatro portas, e quem usa cada uma

| Porta | Para quem | Exemplo | O que há |
|---|---|---|---|
| **MCP** | um programa de IA de quem é da loja, que lê a lista do que pode fazer e escolhe | *"o que mais vendeu na sexta?"* | nada |
| **API** | outro sistema, em que um programador escolheu antes o que chamar | a contabilidade lê as vendas do mês | as rotas `/api/v1/`, feitas para o painel |
| **Webhook de saída** | quem precisa ser avisado na hora | *"entrou um pedido"* | o outbox, que só fala com os nossos serviços |
| **Integração própria** | um aparelho ou um serviço com o jeito dele | impressora, provedor da nota, provedor do Pix, WhatsApp | nenhuma em código; cada uma tem o seu marco |

**As integrações próprias que um marco já pede não esperam esta ADR:** a impressora é da fatia 6b (ADR-086), o Pix na entrega é do marco 4, e o online, do 8; o WhatsApp é
do 7a, e a nota é do 8. **O webhook que entra também já tem dono** (`pagamento.md` §4, `conversa.md` §11). O que espera é a porta para quem é
de fora.

### 2. Cinco regras

**A regra 1 vale para toda porta. As regras 2 a 5 valem para a porta de quem é de fora:** MCP, API e webhook de saída. A integração própria de
um marco segue a regra 1 e o documento dela: a via do entregador leva nome, telefone e endereço, e a nota pode levar o destinatário. A
conversa do cliente, que não tem permissão nenhuma (ADR-054), e a leitura pública do cardápio também ficam fora das regras 2 a 5.

1. **Uma regra só.** Cotar um pedido dá o mesmo resultado pelo painel, pela conversa, pela API ou pelo MCP. A porta traduz e chama o
   caso de uso; regra escrita na porta é defeito.
2. **Quem entra, entra por uma loja, com permissões.** A conexão vale para uma loja, tem só o que o dono deu, nunca mais do que ele tem, e
   ele a desliga quando quiser. Loja sem acesso é 403, e recurso que não é da loja é 404, como no painel (ADR-056).
3. **Começa só lendo.** Escrever vem depois, porta por porta, e o que mexe em preço, pedido ou dinheiro pede a confirmação de
   uma pessoa da loja com a permissão, no painel. O pedido do cliente continua a nascer do botão do canal (`conversa.md`, V3).
4. **Dado de cliente não sai** sem uma decisão própria: nem nome, nem telefone, nem endereço, nem conversa. O aviso de um webhook leva o
   identificador do pedido, e não o pedido.
5. **Reavalia-se no fim do marco 6**, ou antes, se um comerciante pedir.

### 3. O que cada porta poderá alcançar

| Função | A partir de quando |
|---|---|
| cardápio, preço, o que acabou, horário, bairros | já há regra; falta a porta |
| ver e lançar pedidos | marco 3 |
| encerrar e registrar o pagamento | marco 4; o pedido de entrega, marco 6 (ADR-095) |
| fechamento do dia e vendas | marco 6 |

**Equipe, permissões e documento da loja ficam fora de toda porta de terceiros.**

## Consequências

**Nada se constrói, e as rodadas de hoje ganham uma pergunta:** esta regra está no caso de uso, ou ficou na rota? Se ficou na rota, a porta
seguinte a copia.

**O MCP bate de frente com a ADR-045.** Aqui um serviço encaminha ao outro o token que recebeu. A especificação do MCP proíbe isso: *"The MCP
server MUST NOT pass through the token it received from the MCP client"*, e o servidor só aceita token emitido para ele
([autorização](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/security-considerations.md), versão de
28/07/2026). A porta do MCP precisa de um token próprio, e de outro para falar com os nossos serviços. É vizinha da pergunta que a ADR-054 deixou
aberta para o canal, e não a mesma: lá não há pessoa do outro lado, e aqui há uma que autorizou.

**O evento interno não é o aviso público.** Os eventos com sufixo `V1` evoluem no ritmo dos nossos serviços (ADR-027), e um terceiro que os lesse
travaria essa mudança. O webhook de saída tem corpo próprio, assinatura, identificador para não contar duas vezes, e nova tentativa quando o
outro lado falha.

**As rotas do painel também não são a API pública**, pelo mesmo motivo: abrir uma é prometer que ela não muda.

**Porta aberta à internet pede limite por loja** (razão, linha 121) e um lugar para o segredo (linha 118).

## Alternativas consideradas

**Só o MCP, para tudo.** **Recusada:** contabilidade e estoque não têm IA para escolher o que chamar, e o MCP não serve para avisar sozinho um
sistema que não está ligado nele.

**Construir agora.** **Recusada:** antes do marco 3 não há pedido, e antes do 6 não há a leitura das vendas. A porta mostraria só o cadastro e o
cardápio.

**Deixar a API para sistema de gestão fora de vez.** **Não escolhida pelo Rafael:** a pergunta volta no fim do marco 6. O caminho pensado
para o contador continua sendo a exportação.

**Esperar um comerciante pedir, como estava.** **Mudada pelo Rafael:** o fim do marco 6 também conta, porque aí há números para responder.

## O que esta ADR não decide

Se o produto vira plataforma, com programas de terceiros instalados pelo comerciante (ADR-085); se alguma porta se cobra à parte; qual das
quatro vem primeiro; e como a conexão se guarda — como mais um membro, que é o que a proposta dos agentes diz, ou como coisa própria —, com
o que acontece a ela quando quem a criou sai da loja. **O agente do cliente**, que pede por ele, continua na proposta dos agentes, com as perguntas dela.

## Gatilho escrito

**O fim do marco 6, mesmo que nenhum comerciante tenha pedido.** Aí uma ADR escolhe que porta se constrói primeiro, ou nenhuma, e resolve com
que credencial quem é de fora entra, à luz da ADR-045 e da regra do MCP sobre o token.

## Emenda de 02/01/2027, R-29 — a maquininha ligada ganha marco

A Decisão 1 lista as integrações próprias que já têm marco. **A maquininha ligada ao sistema entra na lista, no marco 8** (ADR-099). Segue a regra 1 e o
documento dela, como as outras.
