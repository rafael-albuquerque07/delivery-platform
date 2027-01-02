# Proposta — pronto para vender: o atendente com IA e o fiscal antes da primeira venda

- **Status:** **proposta. Não é ADR, não está no índice, não vale como decisão.** A ordem até a venda está decidida
  na ADR-091; o como está aqui.
- **Data:** 26/12/2026 · **entrou no repositório na R-22**, em 27/12/2026
- **Nasce de:** uma conversa de 26/12/2026 do Rafael sobre treinar e hospedar um modelo aberto para o
  atendimento das lojas, e sobre o que tem de existir no dia da venda, conferida em `6d63e3c`
- **Relacionada:** `o-harness-do-assistente.md` (as travas do modo `ASSISTIDO`);
  `emissao-fiscal-onde-mora-o-certificado.md`; `conversa.md`; ADR-013; ADR-083

> ⚠ **Quem escreveu esta proposta não é contador nem advogado.** O que ela diz sobre nota fiscal é
> informação para decidir e para levar a quem é.

## 1. O que está decidido, e o que esta proposta acrescenta

**A ADR-091 decide:** a primeira venda espera o atendente com interpretação automática e a emissão fiscal, nesta ordem,
e o pagamento online não a segura. **O Rafael escolheu também** que modelo, treino e hospedagem são trabalho de desenvolvimento, e não
esperam número de lojas.

**O que esta proposta sugere contra o atraso da receita:** um piloto sem cobrança com uma loja, a partir do marco 6.
Piloto não é venda. *O Rafael ainda não escolheu a loja.*

## 2. O que fica pronto antes da venda

| Peça | O que se entrega | Onde entra |
|---|---|---|
| **1 · As conversas de prova** | conversas inventadas em português do bairro, cada uma com a resposta certa: produto, opções, bairro, modalidade, ou *escalar* | **com a rodada do cardápio**, em paralelo: não depende de código do produto |
| **2 · A medida** | um programa em Python que roda as conversas num modelo e conta acerto, erro, demora e custo | com a peça 1 |
| **3 · A escolha do modelo** | três modelos abertos e um comercial na mesma prova | depois do 7a |
| **4 · O treino** | um modelo aberto pequeno ajustado com conversas inventadas, e a mesma prova antes e depois | depois da peça 3 |
| **5 · A hospedagem** | o modelo escolhido no ar, com um segundo caminho se ele cair | marco 9 |
| **6 · As travas** | as quatro lacunas da §3 de `o-harness-do-assistente.md` | marco 9 |

**O treino entra como experimento com regra de decisão, e não como certeza:** o modelo treinado vai para o
produto se errar menos do que o modelo pronto na prova que ele nunca viu. Empate fica com o pronto, que não
precisa ser treinado de novo a cada versão.

## 3. O que o treino ensina, e o que ele nunca ensina

- **Ensina:** entender *"me vê uma de calabresa das grandes, sem cebola"*, gíria, erro de digitação, pedido
  pela metade, e a hora de escalar.
- **Nunca ensina:** cardápio, preço, taxa e horário. Mudam por loja e por dia, e vêm do sistema a cada conversa
  (`conversa.md` §4; V1). Um modelo que decorou preço erra com convicção.

**As conversas são inventadas.** A ADR-013 manda excluir o conteúdo da conversa e não o reaproveitar. **As de
treino e as de prova não se misturam**, ou a prova mede memória. Se outro modelo ajudar a inventá-las, os termos
de uso dele se leem antes: alguns restringem usar a saída para treinar.

## 4. A hospedagem

**Dois caminhos atrás da mesma `InterpretacaoPort`:** o modelo hospedado por nós e um fornecedor de modelo
aberto. O segundo é a reserva do primeiro. E se os dois caírem, a V7 já responde: o modo `DETERMINISTICO`
conclui o pedido. **A loja nunca para por causa do modelo.**

**Contra o quê se compara** — lido em 27/12/2026, e muda depressa. Por loja de 50 pedidos por dia, 30 dias, com três
leituras por pedido, 3.000 tokens de entrada e 150 de saída em cada uma, 730 horas no mês, e o dólar a R$ 5,15, que é um
valor posto para a conta:

| Caminho | Por mês |
|---|---|
| Modelo aberto por fornecedor: o GLM-5.3 Flash na Jarvislabs, US$ 0,075 e US$ 0,25 por milhão [1] | cerca de R$ 6 por loja |
| Placa de 24 GB alugada, ligada o mês todo: a A30 na Jarvislabs, US$ 0,41 por hora [1] | cerca de R$ 1.540, para todas |
| Placa da mesma memória na AWS em São Paulo: a `g5.xlarge`, US$ 1,71 por hora [2] | cerca de R$ 6.430, para todas |

*São exemplos com preço publicado, e não uma escolha:* o modelo se escolhe pela medida da §2.

**Candidato:** no ar, o fornecedor como principal e a hospedagem própria pronta e testada, ligada quando for
preciso. *Hospedar é uma troca de configuração, e não um projeto.*

**O que falta decidir:** se a conversa pode ser processada fora do Brasil (ADR-013), e o contrato de operador
com quem processa.

## 5. O fiscal, antes da venda

**A proposta fiscal previa o contrário.** O §3-B dela mantém o projeto sem emitir nota de verdade até *"o
primeiro lojista pagante"*, que traria o CNPJ e o contador. **Com a ADR-091, os dois vêm antes da venda.**
Continuam valendo: a plataforma nunca guarda certificado de lojista (R3), emitir é configuração da loja (R4), o
Pix é do lojista (R5) e nenhum XML se escreve à mão (R6).

| Passo | O que é | De quem depende |
|---|---|---|
| 1 | a máquina de estados da nota contra uma SEFAZ simulada | só do Rafael |
| 2 | o adaptador de um provedor por API, no ambiente de teste dele | só do Rafael |
| 3 | as três perguntas do contador, e a leitura do art. 22 por um advogado | contador e advogado |
| 4 | uma loja com CNPJ emitindo em homologação, e depois em produção | a loja do piloto, do Simples ou MEI (ADR-091, emenda da R-29), e o contador dela |

**A venda pede os quatro.** Os dois últimos não se resolvem com código, e por isso começam no marco 6, com o
piloto.

**Três fatos que mudam o que já está escrito** — lidos em 26/12/2026, com os endereços no fim:

- **Na entrega em domicílio, a nota pede o destinatário identificado** por CPF, CNPJ ou documento de
  estrangeiro, e o endereço, sem valor mínimo (Sefaz-PE, NFC-e, itens 1.4 e 2.5, atualizado em 10/08/2026) [3].
  **Nenhum documento do domínio nem do PRD cita o CPF do cliente.** Isto alcança o pedido, o painel, a conversa e a
  ADR-013, e a primeira gravação do `Pedido` é da fatia 4. **Candidato:** um campo opcional, pedido só quando a
  loja emite, com o prazo da ADR-013 para documento fiscal. *A leitura é minha, e o contador a confirma.*
- **O MEI está dispensado da NFC-e em Pernambuco** (o mesmo documento, item 1.2). Confirma a R4: há loja que não
  emite.
- **O prazo do Simples mudou.** Duas fontes secundárias dizem que IBS e CBS na NF-e e na NFC-e do Simples passam
  de 01/01/2027 para **01/03/2027** (Ato Conjunto RFB/CGIBS nº 7, de 11/11/2026) [4]. A proposta fiscal, §2.2, ainda
  traz a data antiga. *A norma não foi aberta.*

**O custo por loja de 50 pedidos por dia, em 30 dias:**

| O que | A conta | Por mês |
|---|---|---|
| As notas | 1.500 NFC-e no plano Retail da Focus NFe: R$ 62,90 com 500, e R$ 0,055 por NFC-e a mais [5] | cerca de R$ 118 |
| As mensagens | as 6 por pedido do §9 do PRD são 9.000; as primeiras 1.000 do número são grátis, e as outras custam R$ 0,035 [6] | cerca de R$ 280 |
| O modelo | a conta da §4 | cerca de R$ 6 |

**Perto de R$ 400 por mês.** O §9 do PRD diz R$ 360 só com as mensagens, porque conta R$ 0,04 em todas elas, sem as
grátis. **O preço da assinatura parte daqui.** *O provedor é um exemplo, e não a escolha dele; a página dele avisa que há
outra tabela para 2027, que não foi aberta. O preço das mensagens veio de terceiros: a tabela da Meta não foi aberta.*

**O que fica fora:** o pagamento online e a maquininha ligada, do marco 8, que não seguram a venda (ADRs 091 e 099). O Pix e o cartão caem na conta do lojista, e a
plataforma cobrar em nome da loja continua atrás do portão do advogado.

## 6. O que não muda

A porta não tem campo de valor. A confirmação é botão. A alergia escala antes do modelo. A cotação é do
`catalog`. **Nenhum treino afrouxa nenhuma das quatro.**

## 7. Alternativas consideradas

**Vender no fim do marco 6 ou do 7a, e a IA depois.** Traz receita e uso real mais cedo. **Não escolhida pelo
Rafael em 26/12/2026.**

**Vender com o fiscal simulado, e a nota depois.** **Não escolhida pelo Rafael em 26/12/2026.**

**Treinar antes de medir um modelo pronto.** Não proposta: sem a prova, não há como dizer se o treino melhorou.

**Só hospedagem própria, sem reserva.** Não proposta: uma placa que cai na sexta à noite atinge todas as lojas.

## Gatilho escrito

**A primeira rodada de código depois da R-22.** Aí nascem as conversas de prova e a medida, em paralelo com o
que ela fizer.

**A primeira rodada que desenhar o modo `ASSISTIDO`.** Aí a ADR escolhe o modelo pela medida, com o treinado
entre os candidatos, e decide a hospedagem e a reserva.

**A primeira rodada que desenhar a fatia 4 da ADR-086, o `Pedido` no `order`.** Aí ela decide se o pedido guarda o
documento do cliente, e com que prazo, antes da primeira migration.

**A primeira loja que aceitar o piloto.** Aí se abrem os passos 3 e 4 da §5, com o contador dela.

## Fontes

- [1] Jarvislabs, placas e modelos: `https://jarvislabs.ai/pricing` — lida em 27/12/2026
- [2] DoiT, a `g5.xlarge` em `sa-east-1`: `https://www.doit.com/compute/compute/aws/sa-east-1/g5.xlarge` — lida em 27/12/2026; é
  de terceiro, e não a tabela da AWS
- [3] Sefaz-PE, NFC-e: `https://www.sefaz.pe.gov.br/Legislacao/Tributaria/Documents/Legislacao/Informativos%20Fiscais/NFC-e%20-%20NOTA%20FISCAL%20CONSUMIDOR%20ELETR%C3%94NICA.pdf`
  — lida em 26/12/2026
- [4] O Simples: `https://www.geradordanfe.com.br/artigos/ato-conjunto-rfb-cgibs-7-2026-simples-nacional` e
  `https://blog.esimplesauditoria.com.br/nt-2026-005-simples-nacional-nfe-nfce/` — lidas em 26/12/2026, secundárias
- [5] Focus NFe: `https://focusnfe.com.br/precos/` — lida em 27/12/2026
- [6] As mensagens no Brasil: `https://wabaindex.com/learn/whatsapp-api-pricing-brazil` e
  `https://vectalk.com.br/blog/en/whatsapp-api-pricing-brazil/` — lidas em 27/12/2026, secundárias
