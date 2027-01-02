# Proposta — os agentes de terceiros e o canal: três lugares, e o que o Muse muda

- **Status:** **proposta. Não é ADR, não está no índice, não vale como decisão** — salvo as escolhas do
  Rafael na §3.1, que a ADR do 7a lê como decididas.
- **Data:** 24/12/2026 · **entrou no repositório na R-22**, em 27/12/2026
- **Nasce de:** duas perguntas do Rafael, de 24/12/2026 — *se faz sentido integrar ao projeto, pelo
  WhatsApp, um agente como o Claude Duet, o Dots, o Grok Bot, o OpenBot ou o Muse*, e *se o Muse, por
  ser nativo no WhatsApp, pede uma emenda no PRD* —, conferidas contra o repositório em `6d63e3c`
- **Só pode virar ADR depois de:** um dos gatilhos do fim disparar; esta proposta não decide nada antes

> ⚠ **Quem escreveu esta proposta não é advogado.** O que ela diz sobre os termos da Meta e sobre o
> Cade é informação para decidir e para levar a quem é.

---

## 1. O que o repositório já diz

| O que | Onde |
|---|---|
| **O pedido nasce predominantemente em conversa**; se deixar de valer, *"o canal deixa de ser fundação e vira integração acessória"* | `PRD.md` §5, a **P4** |
| **O comerciante é o cliente**; se deixar de valer, *"voltam descoberta, busca e navegação entre lojas"* | `PRD.md` §5, a **P3** |
| *"Marketplace, descoberta e comparação entre lojas"* está fora do escopo | `PRD.md` §7 |
| **O que vende o produto é o fechamento de expediente**, e não o cardápio digital nem o rastreamento no mapa | `PRD.md`:9 |
| **A conversa entende. O sistema decide.** | `conversa.md`, abertura |
| **A confirmação é um toque em botão com identificador conhecido**, e nada mais | `conversa.md` §5; V3 |
| **A loja vem do número de destino** da conversa | `conversa.md`, V6 |
| O áudio é descartado depois da transcrição, e a coordenada exata não é gravada nem logada | ADR-013 §4; `conversa.md`, V9 |
| **A vitrine é de uma loja, nunca uma lista de lojas** | `o-cardapio-por-link.md` §2 |
| **O primeiro comerciante que pedir para integrar outro sistema** abre a ADR que decide se o produto vira plataforma; e o fim do marco 6 abre a da primeira porta | ADR-085 e ADR-098; razão, linhas 128 e 165 |

## 2. O que a pesquisa achou — com o grau de certeza de cada coisa

**Legenda:** 🟢 fonte da própria empresa · 🟡 só imprensa ou fornecedor · 🔴 não consegui ler a fonte.
Tudo desta seção foi lido em 24/12/2026, salvo a §2.2, de 28/12/2026, e muda depressa.

- 🟢 **O Muse chegou ao Brasil em 03/12/2026**, para maiores de 18 anos, no aplicativo, no `muse.ai` e
  no WhatsApp. É grátis *"para a maioria das necessidades do dia a dia"*, com planos pagos.
- 🟢 **Ele é o agente do consumidor.** A pessoa conversa com o Muse, e não com a loja. Ele *"sempre
  pede a sua aprovação antes de concluir uma compra ou reserva"*.
- 🟢 **Os parceiros brasileiros são marcas grandes**: Magalu, Shopee, VTEX, Carrefour, Rappi, entre
  outras. O Rappi aparece como supermercado, farmácia e beleza. Nenhum parceiro é descrito como
  comida de restaurante, e o iFood não está na lista.
- 🟢 **A porta de entrada para outros existe:** um conector, que pode ser um servidor MCP, com OAuth ou
  chave de API, até 200 ferramentas, e revisão da Meta antes de publicar. Quem envia comprova a
  organização e a autoridade para enviar. Quem vende é a loja; a Meta não é parte da venda.
- 🔴 **O que os termos lidos não respondem:** se um conector só pode falar por muitas lojas
  independentes; se o conector funciona dentro do WhatsApp; se o telefone ou o endereço de quem pede
  chegam ao conector; e o pagamento na entrega. As políticas do conector (`platform.muse.ai/policies`)
  não abriram.
- 🟡 **O Meta Business Agent é outro produto:** o atendente da Meta para a loja, no WhatsApp. Segundo
  fornecedores, já atende no Brasil, recomenda itens do catálogo e fecha vendas, a US$ 2 por milhão de
  tokens. As fontes divergem sobre a data e sobre quem paga.
- 🟢 **A regra de assistentes gerais no WhatsApp tem exceção no Brasil:** desde 11/03/2026, um
  *"AI Provider"* pode atender números +55, com tarifa própria. 🟡 O Cade suspendeu a proibição, e o
  processo segue aberto.
- 🟡 **Os agentes do dono** — Claude Duet, Dots, Grok Bot, OpenBot — trabalham para quem os assina.
  O Duet e o Dots não estão no WhatsApp. O Grok Bot anunciou um conector *WhatsApp Business*, sem
  dizer como funciona. O OpenBot fala com o dono pelo WhatsApp, e roda no computador dele.

### 2.1 · Um caso real, de 24/12/2026

O Rafael pediu ao Muse dele, no WhatsApp, uma pizzaria do bairro, com a localização compartilhada. **É uma
conversa só, de uma pessoa só**, e está aqui sem nome de loja, sem telefone e sem endereço.

| O que aconteceu | O que isso diz |
|---|---|
| O Muse indicou três lojas, com uma *"primeira opção"* | A descoberta que a P3 recusa já é feita por outro. A loja precisa **ser achada**, e não de uma lista nossa |
| A loja mais próxima ficou de fora. O Muse disse que ela só divulga no Instagram e no WhatsApp, sem endereço nem horário | É o perfil do `PRD.md` §3.1, e ele é invisível para o agente do cliente |
| Com o link do Instagram na mão, ele achou o WhatsApp, uma promoção e os dias de dezembro em que a loja fecha | Um link com texto legível bastou, sem conector |
| Nas duas indicações ele mandou confirmar pelo telefone ou WhatsApp **da loja** | O caminho terminou na conversa com a loja, que é o que a P4 diz |
| Ele trocou a cidade de uma loja de mesmo nome, e a troca estava errada | Dado de loja vindo de agente não é confiável: reforça a regra do preço e a da loja nomeada |

**Depois ele pediu que o Muse montasse um pedido e parasse antes de enviar.** O Muse perguntou o sabor, a
modalidade, o pagamento e o endereço, os quatro com botões, e entregou **uma mensagem de texto pronta para o
WhatsApp da loja**:

| O que aconteceu | O que isso diz |
|---|---|
| O pedido virou texto livre para o número da loja, sem conector | **O 7a já é a porta por onde o agente do cliente entra.** O conector é melhoria, e não condição |
| A mensagem termina pedindo o total com a taxa e a chave Pix | É o que a cotação responde. Quem responde mais rápido fecha a venda |
| A pizza saiu com faixa de preço, e ele não perguntou o tamanho | Grupo obrigatório e preço fechado só existem no sistema da loja |
| Ele ofereceu Pix, cartão e dinheiro sem saber o que a loja aceita | Os métodos por modalidade têm de vir da loja |
| O endereço tirado da localização estava errado, e o cliente corrigiu por escrito | Confirma a P5 e a V9: endereço é texto, e não coordenada |
| O mesmo bairro apareceu com dois nomes, um deles com *"Vila"* na frente | A normalização da `AreaDeEntrega` não junta os dois. A loja recusaria um vizinho |

**O que falta saber:** de que número a mensagem sai, e em que conversa a resposta da loja chega. O Muse diz
que envia se o cliente mandar, e isso não foi exercido. *Respondido em parte em 28/12/2026 (§2.2).*

**O que ele acrescenta à vitrine do 7a:** nome, bairros atendidos, horário e contato, em texto. O sistema já
guarda os quatro. Sem o endereço, que é escolha do lojista (§3.1), os bairros da `AreaDeEntrega` ainda
respondem *"entrega aqui?"*.

**E uma lacuna que é nossa:** o horário do domínio é semanal (razão, linha 23). Uma loja que fecha em
25/12 e 01/01 não tem onde escrever isso, e a vitrine diria *"aberta"*.

### 2.2 · O mesmo caso, enviado de verdade, em 28/12/2026

O Rafael mandou o Muse enviar o pedido, e depois o mudou duas vezes. **Continua sendo uma pessoa só, com uma loja só**, sem nome de loja, sem
telefone e sem endereço. A loja ainda não tinha respondido quando isto foi escrito.

**O que a §2.1 deixou por saber está respondido, para um dos caminhos.** O Muse ofereceu três:

| Caminho | De que número sai | Exercido |
|---|---|---|
| o WhatsApp Web do cliente, aberto no navegador do Muse, com o código lido pelo aparelho dele | do cliente; a resposta da loja chega na conversa dele | sim |
| um link com a mensagem pronta, e o cliente toca em enviar | do cliente | não |
| um grupo com o cliente, a loja e o Muse | do Muse | não |

Nos dois primeiros, os botões da loja chegam ao cliente e a V3 fica de pé. O terceiro não tem resposta aqui.

| O que aconteceu | O que isso diz |
|---|---|
| A loja recebeu uma mensagem comum, sem sinal de que um agente a escreveu | O canal não distingue o agente do cliente, e não precisa |
| Em doze minutos, o pedido virou meio a meio e ganhou um refrigerante, em três mensagens; a primeira foi apagada pelo cliente | Mudar o pedido é caso normal. Vale o resumo refeito inteiro, e não a soma das mensagens |
| A correção dizia *"no endereço informado"*, e o endereço estava na mensagem apagada | Uma mensagem apagada não pode mudar o que já foi confirmado |
| O tamanho da pizza não foi perguntado em nenhum momento; o do refrigerante, sim, com opções que o Muse não tirou de cardápio nenhum | Grupo obrigatório e opção são do cardápio da loja |
| O horário da loja estava só na foto do perfil, e o Muse avisou apenas que era madrugada. Pela foto, ela não abria naquele dia | Horário em imagem é invisível para o agente; a vitrine o traz em texto |
| O navegador do Muse, com a sessão aberta, alcança todas as conversas do cliente; e um aviso do próprio Muse apareceu como mensagem do cliente, fora da conversa com a loja | O risco é do cliente, e não da loja. O produto não pede nem usa esse acesso |

## 3. Os três lugares

| Lugar | De quem é o agente | O que ele faria aqui | Esta proposta |
|---|---|---|---|
| **1 · O agente do comerciante** | do dono da loja (Duet, Dots, Grok Bot, OpenBot) | *"quanto vendi hoje?"*, *"marca a pizza como acabou"* | **espera.** Os gatilhos já existem: razão, linhas 128 e 165, e as regras estão na ADR-098. Entraria como mais um membro, só com as permissões que a loja lhe der |
| **2 · O agente do cliente** | de quem compra (Muse) | achar a loja que o cliente nomeou, ler o cardápio, montar o pedido e escrever para a loja | **entra pelo canal, no 7a.** O conector é uma segunda porta, e só se um comerciante pedir |
| **3 · O atendente da loja** | da loja | conversar com o cliente no número dela | **é nosso**, nos marcos 7 e 9. O concorrente deste lugar é o Meta Business Agent, e não o Muse |

**Por que o Muse não substitui o canal.** O cliente da pizzaria escreve para o número da pizzaria. Com
o Muse ele escreve para o Muse. São conversas diferentes, e a loja continua precisando responder na
primeira — inclusive quando quem escreve por ele é o Muse (§2.1). E um conector precisa chamar algo
que cote e crie o pedido, que é o marco 3: com ou sem o Muse, o próximo passo é o mesmo.

### 3.1 · O que o Rafael decidiu em 24/12/2026

**O cardápio publicado de toda loja é público.** A leitura pública nasce com o 7a, ao lado das rotas de hoje,
e não no lugar delas: o painel segue lendo rascunho e produto fora do ar, com sessão, e a ADR-068 proíbe que
quem compra passe pela rota dele (razão, linha 69). **Público é o que a loja publicou:** nome, bairros
atendidos e taxa, horário, contato, formas de pagamento, produtos com preço e o que acabou. **Não é público:**
rascunho, equipe, vendas, dado de cliente, o documento da loja. **E é sempre uma loja por vez**, nunca a
lista das lojas (P3).

**O endereço, o lojista escolhe:** muita loja que só entrega funciona em casa. *Candidato, para a ADR do 7a:*
ele nasce escondido, e quem o mostra é o lojista.

**A relação do produto é com o lojista, e a do lojista é com o cliente dele.** O risco de *"ficar com o
relacionamento com o cliente"* (`PRD.md`:31) é do lojista: é ele quem perde o contato se um agente ficar no meio.

## 4. O que a ADR do lugar 2 tem de resolver — nenhum decidido

- **De quem é a conversa.** Se a mensagem sai do número do cliente, ele recebe os botões da loja e confirma
  com o próprio toque: a V3 fica de pé, e o contato é o dele. Se sai de um número do agente, os botões
  chegam a quem não é o cliente, e o contato da loja passa a ser o agente. **Muda tudo o que vem abaixo.**
- **O pedido inteiro na primeira mensagem.** O modo `DETERMINISTICO` responde com o menu e joga fora o que
  veio escrito; quem o lê é o `ASSISTIDO`, no marco 9.
- **Quem escolhe a loja, se houver conector.** Um conector da plataforma que recebe *"quero uma pizza"* e
  devolve lojas é descoberta, que a P3 e o §7 do PRD recusam. **Candidato:** toda ferramenta exige a loja, nomeada pelo
  cliente ou vinda do link da vitrine, e nenhuma lista lojas. **O cuidado:** no canal a loja sai do número
  de destino, nunca do que o cliente escreve (V6), e aqui não há número. A ADR diz o que faz o papel dele.
- **O que confirma o pedido.** A V3 exige o botão do canal, e no Muse quem confirma é o cartão dele.
  **Candidatos:** o pedido entra como proposta, e a loja ou o cliente confirma por uma porta nossa; ou
  a V3 é emendada para aceitar a aprovação do agente, com a marca da cotação junto.
- **O preço.** Vem da cotação, e a cotação envelhecida se refaz (ADR-018). Isto não se negocia por porta.
- **Quem é o cliente, no conector.** O canal conhece o telefone de quem escreve. Se o conector não o entrega, a loja
  não tem para quem ligar, e o teto contra trote do `PRD.md` §11 perde a base.
- **O serviço sem portador.** A cotação de hoje pede o token de um portador (ADR-088), e aqui não há
  um: é a mesma contradição do canal (ADR-054; razão, linha 48).
- **A alergia.** O piso determinístico da V5 olha a mensagem do cliente, e o agente entrega a dele
  resumida.
- **A dependência.** O canal e o agente seriam da mesma empresa. O risco *"dependência de um único canal
  externo"* do §11 cresce, e não diminui, se o Muse virar a porta principal.

## 5. A emenda no PRD

**A P4 não muda.** Ela cai se o pedido deixar de nascer na conversa com a loja, e nenhuma medida mostra
isso. O que o PRD não tinha escrito era o risco. **A R-22 escreveu as duas trocas**, com o sim do Rafael, de 27/12/2026:

**No §5, depois da tabela:**

> **Emenda de 27/12/2026.** A conversa da P4 é a do cliente com a loja, mesmo quando quem escreve
> por ele é um agente pessoal. O pedido que chegar por outra porta de agente, sem passar por essa conversa,
> entra na mesma fila. A P4 é revista se essa porta trouxer mais pedidos do que a conversa.

**No §11, uma linha:**

> | **O cliente passa a pedir por um agente pessoal, e não na conversa com a loja** | O canal deixa de ser onde o pedido nasce, e a P4 cai | Várias portas e uma fila só, desde a H4.5; valor sempre da cotação; a loja é nomeada por quem pede, nunca sugerida; o que vende o produto continua sendo o fechamento |

**Por esta proposta, o §4.1, o §7 e o §10 ficam como estão:** os princípios, os não-objetivos e a ordem dos
marcos. *A ordem mudou na mesma rodada, por outro motivo (ADR-091).*

## 6. Alternativas consideradas

**O Muse como a porta principal, no lugar do 7a.** **Não proposta.** Deixa sem resposta quem escreve
para o número da loja, depende de uma aprovação da Meta, e reabre a P3. *Se um dia valer, a ADR que a
aceitar emenda a P3, a P4 e a V3 primeiro.*

**O Meta Business Agent como atendente, no lugar dos marcos 7 e 9.** **Não proposta, e é a mais séria
das alternativas:** é barato e já existe. O que falta saber é se ele cota pelas nossas regras e entrega
o pedido na nossa fila. Se entregar, o 7b e o 9 podem encolher; o terceiro gatilho abaixo é para isso.

**Construir um conector agora.** **Não proposta:** não há pedido para ele criar.

## 7. As consequências ruins de esperar

- Se o Muse pegar entre os clientes das lojas antes do conector, a plataforma chega atrasada, e a
  revisão da Meta não tem prazo publicado.
- Os fatos da §2 envelhecem em semanas: quem abrir esta proposta relê as fontes antes de decidir.

## Gatilho escrito

**A primeira rodada que desenhar o 7a.** Aí a §2 é reconferida nas fontes, e a ADR do 7a diz se a
vitrine da loja sai legível para um agente — nome, bairros atendidos, horário, contato, preço e
*"acabou"* em texto, nunca só em imagem —, o que ela mostra numa data em que a loja fecha, o que o canal
responde a um pedido inteiro escrito na primeira mensagem, e como um bairro escrito de outro jeito acha a
área dele — pelo CEP, por uma lista de bairros com botões, ou por um apelido na área.

**O primeiro comerciante que pedir para vender pelo Muse, ou que receber um pedido por um agente do
cliente.** Aí uma ADR responde às perguntas da §4, decide o conector ou o recusa, e a P4 é medida.

**O primeiro comerciante que já atender os clientes com o agente da Meta.** Aí uma ADR decide se ele
convive com o canal, se o substitui em parte, e o que sobra do 7b e do marco 9.

## Fontes, lidas em 24/12/2026

- Meta, o Muse no Brasil: `https://about.fb.com/br/news/2026/12/muse-o-agente-pessoal-de-ia-da-meta-chega-ao-brasil/`
- Meta, os parceiros: `https://about.fb.com/br/news/2026/12/muse-chega-ao-brasil-conectado-as-marcas-que-fazem-parte-do-dia-a-dia-dos-brasileiros/`
- Meta, o conector: `https://platform.muse.ai/docs` e `https://platform.muse.ai/terms`
- Meta, os provedores de IA no WhatsApp: `https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers`
- CNN Brasil, o Cade: `https://www.cnnbrasil.com.br/economia/money/negocios/cade-mantem-medida-preventiva-que-obriga-meta-a-permitir-chatbots-de-ia-no-whatsapp/`
- GoRedirect e Greatcase, o Business Agent: `https://goredirect.com.br/blog/meta-business-agent-ia-whatsapp-vale-pagar` e `https://greatcase.com.br/blog/meta-business-agent-quanto-custa-o-agente-de-ia-para-whatsapp/`
- Os agentes do dono: `https://the-decoder.com/anthropic-officially-launches-claude-duet-in-more-than-150-countries-without-a-waitlist/`, `https://openai.com/index/introducing-dots/`, `https://datanorth.ai/news/grok-bot-small-business-connectors` e `https://openbot.run/guides/whatsapp-ai-agent`
