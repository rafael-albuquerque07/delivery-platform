# PRD — Plataforma de Delivery para Comércio de Bairro

## 1. Resumo executivo

Uma pizzaria de bairro recebe pedidos pelo WhatsApp, anota no caderno, calcula o troco de cabeça e, às onze da noite, tenta descobrir quanto vendeu e quanto o motoboy tem no bolso. Erra. Discute. Aceita a diferença e vai dormir.

Este produto transforma esse WhatsApp em sistema — sem tirar o comerciante do canal onde o pedido já acontece, sem cobrar comissão sobre a venda e sem exigir que ele aprenda um software novo.

A funcionalidade que vende o produto não é o cardápio digital nem o rastreamento no mapa. É o **fechamento de expediente**: ao fim do turno, uma tela mostra quanto entrou por método, quanto cada entregador recebeu e deve, qual a divergência de caixa e quanto ele tem a pagar de diária e comissão. O que hoje leva trinta minutos de papel e termina em desconfiança passa a levar dois minutos e terminar em extrato.

**Não somos um marketplace.** Não intermediamos a escolha do consumidor, não cobramos percentual da venda e não somos donos do cliente. O comerciante é o cliente do produto; o consumidor é usuário.

---

## 2. Problema

### 2.1 Como o comércio de bairro opera hoje

| Etapa | Ferramenta atual | O que dá errado |
|---|---|---|
| Receber pedido | WhatsApp pessoal ou Business | Pedido some na conversa; cliente sem resposta desiste |
| Registrar | Caderno, bloco de comanda | Ilegível, perdido, sem histórico |
| Calcular | Calculadora, cabeça | Erro de conta e de troco |
| Despachar | Grito para o motoboy | Ninguém sabe quem levou o quê |
| Receber | Dinheiro, maquininha, Pix na entrega | Comprovante falso de Pix; troco errado |
| Fechar o dia | Papel e memória | Divergência inexplicável, atrito com o entregador |
| Saber quanto vendeu | Não sabe | Decisão de compra e de preço no escuro |

### 2.2 Por que as alternativas não resolvem

**Marketplaces de delivery** trazem volume e cobram por isso — comissão sobre cada venda, além de ficarem com o relacionamento com o cliente. Resolvem a demanda, não a operação. E o comerciante continua com caderno para os pedidos que chegam pelo WhatsApp, que costumam ser a maioria dos recorrentes.

**Sistemas de PDV tradicionais** foram desenhados para o balcão. Exigem computador, treinamento e um fluxo que não começa onde o pedido de fato nasce. O atendente acaba digitando de novo, no sistema, o que já leu no WhatsApp.

**Planilhas e cadernos** custam zero e é por isso que sobrevivem. Qualquer substituto precisa ser melhor no fechamento de caixa já na primeira semana, ou o comerciante volta para o papel.

### 2.3 A dor que decide a compra

De todas as dores acima, uma se repete todo dia, envolve dinheiro e gera conflito interpessoal: **não saber, ao fim do expediente, quanto entrou, por qual método, e com quem está o dinheiro.**

É essa dor que o produto ataca primeiro. Cardápio, pedido e entrega existem para produzir o dado que fecha o caixa.

---

## 3. Público-alvo

### 3.1 Perfil do estabelecimento

| Atributo | Faixa-alvo |
|---|---|
| Segmento | Pizzaria, hamburgueria, açaí, marmitaria, minimercado, hortifruti, distribuidora de água e gás |
| Lojas | 1 a 3 |
| Pedidos por dia | 20 a 150 |
| Entregadores | 1 a 4, **próprios** — diarista, CLT ou fixo da casa |
| Origem do pedido | WhatsApp majoritariamente; telefone e balcão em menor volume |
| Pagamento | Predominantemente na entrega: dinheiro, maquininha e Pix |
| Como serve | Entrega, retirada e consumo no local — os três, ou os que a loja escolher (ADR-096) |
| Maturidade digital | Opera pelo celular; raramente usa computador |

### 3.2 Personas

**Marli — dona da pizzaria (comprador e usuário principal)**
52 anos, atende o WhatsApp entre um forno e outro. Não usa computador; faz tudo pelo celular. Já testou dois sistemas e abandonou os dois porque "dava mais trabalho que o caderno". Compra o produto se o fechamento do dia parar de dar diferença. Cancela se precisar aprender algo complicado.

**Rafa — atendente do turno da noite (usuário de alta frequência)**
22 anos, opera o painel durante o pico. Precisa que a tela mostre o que fazer sem procurar. É quem sofre se o sistema for lento ou tiver muitos cliques. Não deve ter permissão para ver faturamento nem alterar preço.

**Jorge — entregador da casa (usuário periférico, alto impacto)**
Recebe diária mais comissão. Sai com fundo de troco da loja e volta com dinheiro no bolso. Quer saber, sem discussão, quanto entregou e quanto vai receber. É a outra ponta do conflito que o fechamento resolve.

**Cliente final (usuário, não comprador)**
Quer pedir pelo WhatsApp, sem baixar aplicativo e sem se cadastrar. Tolera esperar; não tolera não ser respondido. Repete o mesmo pedido com frequência.

---

## 4. Proposta de valor

> **Seu WhatsApp vira sistema. Seu dia fecha sozinho.**

| Para | Que sofre com | O produto oferece | Diferente de |
|---|---|---|---|
| Dono de comércio de bairro | Caixa que não fecha e pedido que se perde | Operação completa a partir do canal que ele já usa, com fechamento de expediente automático | Marketplace, que traz demanda mas cobra comissão e não organiza a operação |
| | Comissão sobre cada venda | Assinatura fixa por loja | Percentual sobre faturamento |
| | Sistemas que exigem treinamento | Fluxo que começa na conversa que ele já teria | PDV desenhado para balcão |

### 4.1 Princípios de produto

1. **O comerciante é o cliente.** Toda decisão de escopo passa por "isto serve ao dono da loja?".
2. **O canal é o WhatsApp.** Não competimos por atenção com um aplicativo que o cliente teria que instalar.
3. **Assinatura, não comissão.** O preço não pode crescer com o sucesso da loja.
4. **O dinheiro tem dono.** Todo valor recebido fora da plataforma é registrado com método, valor e responsável pela custódia.
5. **Simples de largar é simples de adotar.** Se o comerciante não conseguir fechar o primeiro dia sozinho, o produto falhou.

---

## 5. Premissas de negócio

Estas premissas determinam o desenho. Se alguma deixar de valer, o escopo precisa ser revisto.

| # | Premissa | Se deixar de valer |
|---|---|---|
| P1 | A plataforma **não custodia** o valor na maioria das transações | Volta a ser necessário adquirente, captura e estorno como caminho principal |
| P2 | O entregador **pertence ao estabelecimento** | Voltam oferta competitiva e remuneração por corrida |
| P3 | O **comerciante** é o cliente; o consumidor é usuário | Voltam descoberta, busca e navegação entre lojas |
| P4 | O pedido nasce predominantemente em **conversa** | O canal deixa de ser fundação e vira integração acessória |
| P5 | A taxa de entrega é por **área nomeada**, não por distância | Volta a ser necessário cálculo de rota e geoprocessamento |
| P6 | A maioria dos produtos opera em **disponibilidade qualitativa**, não em saldo contado | Controle quantitativo volta ao caminho principal |

**Emenda de 27/12/2026.** A conversa da P4 é a do cliente com a loja, mesmo quando quem escreve
por ele é um agente pessoal. O pedido que chegar por outra porta de agente, sem passar por essa conversa,
entra na mesma fila. A P4 é revista se essa porta trouxer mais pedidos do que a conversa
(`docs/propostas/os-agentes-de-terceiros-e-o-canal.md`).

---

## 6. Escopo funcional

Requisitos organizados por épico. Cada história traz critérios de aceite verificáveis.

### E1 — Conta e estabelecimento

**H1.1** Como comerciante, quero criar minha conta e cadastrar meu estabelecimento para começar a operar.
- Cadastro conclui em uma tela, pelo celular
- Quem cria o estabelecimento vira administrador dele automaticamente, sem passo adicional
- Um mesmo usuário pode ter vínculo com mais de um estabelecimento

**H1.2** Como comerciante, quero definir como minha loja opera para que o sistema se comporte de acordo.
- Tipo de operação: produção (cozinha), separação (balcão) ou mista
- Modalidades aceitas: entrega, retirada ou ambas
- Métodos de pagamento aceitos, por modalidade
- Política de troco: valor máximo de fundo e se aceita pedido sem troco disponível
- Horário de funcionamento
- Pausa manual imediata — *espera o primeiro comerciante que pedir para fechar a loja agora* (ADR-073)
- Desconto para quem retira no balcão, quando o comerciante quiser oferecê-lo
- Pedido mínimo por modalidade, com zero valendo como "sem mínimo"; o que ele conta e a recusa são da H4.5
- Corrigir o que o cadastro da loja gravou: nome, telefone, endereço, bairro, tipo de operação, modalidades, métodos de pagamento e troco — o documento e o fuso têm regra própria (ADR-090)

**H1.3** Como comerciante, quero definir minhas áreas de entrega e taxas por bairro.
- Cadastro de bairros ou faixas de CEP atendidos, com taxa por área
- Endereço fora da área é recusado no momento do pedido, com mensagem clara — *Entra a partir do marco 3*
  - *Verificável:* QUANDO a modalidade é entrega e o endereço não está em nenhuma área ativa da loja, O SISTEMA DEVE recusar o pedido no lançamento, com uma frase que diga que a loja não entrega naquele bairro e traga a lista dos bairros atendidos (ADR-020), e NUNCA DEVE tratar isso como taxa zero (M11). *Decisão do Rafael, 18/11/2026.*
- Taxa zero é valor válido e distinto de área não atendida

### E2 — Equipe e permissões

**H2.1** Como administrador, quero convidar colaboradores com permissões diferentes das minhas.
- Convite por link ou telefone; o colaborador aceita e passa a ver apenas aquela loja
- Permissões concedidas item a item: ver produto, criar produto, alterar produto, desativar produto, ver pedido, alterar status, ver vendas, ver entrega, gerenciar equipe
- Colaborador sem permissão recebe recusa clara, não erro genérico

**H2.2** Como plataforma, preciso impedir escalada de privilégio.
- Quem gerencia equipe administra colaboradores, nunca administradores — *espera a rota das operações de equipe* (razão, linha 73)
- Ninguém concede permissão que não possui
- Um estabelecimento sempre mantém pelo menos um administrador ativo — *espera a rota das operações de equipe* (razão, linha 73)
- Nenhuma tela expõe dado de outro estabelecimento, mesmo com o identificador em mãos

### E3 — Cardápio e disponibilidade

**H3.1** Como comerciante, quero cadastrar produtos com as opções que meu cliente escolhe.
- Produto com preço-base e descrição
- Imagem do produto — *Entra a partir do 7a* (decisão de 17/11/2026: a imagem serve a quem compra, e o armazenamento é decidido com a mídia do canal)
- Grupos de opções com mínimo e máximo de escolhas: tamanho obrigatório, adicionais opcionais, remoções
- Cada opção com seu acréscimo de preço
- Produto rascunho não aparece para o cliente — *Entra a partir do 7a*
- Corrigir nome, descrição, seção e preço de um produto já criado, no cardápio ou fora dele (ADR-090)
- Corrigir nome, mínimo e máximo de um grupo, e nome e acréscimo de uma opção, já criados (ADR-090)
- Renomear uma seção do cardápio (ADR-090)
- Pizza meio a meio, do lado da loja: ligar na seção, escolher a regra de preço — a média dos dois sabores, por padrão, ou o preço do mais caro —, tirar um sabor da mistura e ver quais combinam (ADR-094)
- Montar a pizza de dois sabores que já estão no cardápio, num item só, com a regra de preço da loja aparecendo para quem compra (ADR-094) — *Entra a partir do marco 3* (decisão de 28/12/2026: a tela de montar é a de lançar o pedido)

**H3.2** Como comerciante, quero marcar o que acabou sem precisar contar estoque.
- Estado por produto: disponível, acabando, esgotado hoje, esgotado por tempo indeterminado
- **Esgotado hoje volta automaticamente a disponível na abertura do expediente seguinte**
- Produto esgotado não é oferecido no canal nem aceito no rascunho da conversa — *Entra a partir do 7a*
- Quem só pode marcar o que acabou não altera o produto nem o preço (ADR-090)

> A reativação automática é o que faz o recurso ser usado de verdade. Se o comerciante precisar lembrar de reativar doze itens toda manhã, ele para de usar na segunda semana.

**H3.3** Como comerciante de minimercado, quero controlar quantidade quando o produto exige.
- Modo de controle escolhido por produto: sem controle, qualitativo ou quantitativo
- Produto quantitativo tem saldo, reserva ao entrar no pedido e baixa na conclusão
- *Entra a partir do marco 10*

### E4 — Pedido e painel

**H4.1** Como atendente, quero ver os pedidos chegando e acompanhar o preparo numa tela só.
- Fila por status, com o mais urgente primeiro
  - *Verificável:* QUANDO o atendente abre a fila, O SISTEMA DEVE mostrar os pedidos agrupados por status — `RECEBIDO`, `CONFIRMADO`, `EM_PREPARO`, `PRONTO` e `AGUARDANDO_CLIENTE` —, sem os cancelados, e, dentro de cada grupo, o mais antigo primeiro, pela hora em que o pedido nasceu. *Decisão do Rafael, 18/11/2026; o `pedido.md` §9 deixa a ordem da fila para o produto.*
- Alerta sonoro e visual para pedido novo
  - *Verificável:* QUANDO um pedido entra em `RECEBIDO` e a fila está aberta num navegador, O SISTEMA DEVE tocar um som e destacar o pedido em até 10 segundos, e o destaque fica até alguém confirmar o pedido (T02). *Decisão do Rafael, 18/11/2026; o intervalo da consulta periódica é da fatia 6 (ADR-086, Decisão 3), dentro desses 10 segundos. O som só toca depois de uma interação com a página: é limite dos navegadores, não escolha.*
- Subestados coerentes com o tipo de operação: na fila, em produção, finalizando (cozinha); separando, conferido, embalado (balcão)
  - *Verificável:* QUANDO um pedido está em `EM_PREPARO`, O SISTEMA DEVE oferecer só os subestados do tipo de operação da loja — a tabela de subestados do `pedido.md` — e DEVE recusar um subestado fora desse conjunto (T13).
- Impressão ou exibição do pedido para a produção
  - *Verificável:* QUANDO um pedido é confirmado, O SISTEMA DEVE exibir numa tela própria, para a produção, os itens congelados, com as opções escolhidas. *Decisão do Rafael, 18/11/2026.*
  - *Verificável:* QUANDO o atendente toca em imprimir num pedido confirmado, O SISTEMA DEVE oferecer a **comanda da cozinha** — o número do pedido no dia, a hora, os itens e as opções escolhidas, sem preço — e, se a modalidade for entrega, a **via do entregador** — o número, o nome e o telefone do cliente, o endereço e o bairro, o valor a cobrar (`totalEfetivo`), o método de pagamento e o troco —, nas larguras de 58 e de 80 mm, pela janela de impressão do navegador e por impressora térmica Bluetooth no Chrome do Android; as duas vias trazem *"NÃO É DOCUMENTO FISCAL"*. *Decisão do Rafael, 20/11/2026: imprimir a comanda e a via do entregador. As larguras de 58 e 80 mm, os campos de cada via e o aviso "NÃO É DOCUMENTO FISCAL" são proposta da P-7, aceita em 12/12/2026.*

**H4.2** Como cliente, quero montar meu pedido e saber o total antes de confirmar.
- Um pedido contém itens de um único estabelecimento
- Total exibido com itens, taxa de entrega e desconto discriminados
- Preço alterado entre a montagem e a confirmação exige nova confirmação explícita — nunca cobrança silenciosa da diferença

**H4.3** Como comerciante de mercado, quero substituir um item que acabou sem cancelar o pedido.
- Substituição por similar, remoção ou cancelamento, com registro de quem autorizou e por quê
- O valor original permanece registrado; o ajuste é lançamento novo, com histórico
- *Entra a partir do marco 10*

**H4.4** Como comerciante, quero cancelar ou o cliente cancelar dentro da regra.
- Todo cancelamento registra a causa
  - *Verificável:* QUANDO um pedido é cancelado, por qualquer transição de cancelamento da tabela, O SISTEMA DEVE guardar o motivo — um valor da lista fechada `motivoCancelamento` da ADR-010 —, o instante e, onde a tabela de transições o exige, o autor; e DEVE recusar todo cancelamento sem motivo (I9 do `pedido.md`).
- Pedido pago que é cancelado dispara devolução do valor — *Entra a partir do marco 8* (ADR-030: o cancelamento de pedido pago online é o caminho de devolução do marco 8)
- Pedido não pode ficar sem saída possível em nenhum estado
  - *Verificável:* PARA cada estado não terminal que o marco 3 alcança, a tabela de transições DEVE ter ao menos uma saída construída, e um teste DEVE percorrer a tabela e falhar se algum não tiver (`pedido.md` §3, *"Como isto vira teste"*, item 4).

**H4.5** Como atendente, quero lançar no painel um pedido que chegou por telefone ou no balcão, para que ele entre na mesma fila dos que chegam pelo canal.
- O pedido lançado nasce pela mesma transição que o do canal — a T01 do `pedido.md` —, com as mesmas guardas: itens vendáveis, área atendida na entrega, invariantes de valor e regra do troco
  - *Verificável:* QUANDO o atendente lança um pedido, O SISTEMA DEVE criá-lo pela T01 e DEVE recusá-lo, com uma frase por guarda, se algum item não for vendável, se a modalidade for entrega e o endereço não estiver numa área ativa, se os valores violarem as invariantes, ou se a regra do troco não for cumprida.
- O pedido mínimo da modalidade vale também para o pedido lançado, sem aceite manual por cima dele (ADR-028 §4)
  - *Verificável:* QUANDO o total dos itens, sem a taxa de entrega, for menor que o pedido mínimo da modalidade, O SISTEMA DEVE recusar o lançamento, sem aceite manual por cima (ADR-028 §4), e a recusa DEVE dizer o valor do mínimo.
- Quem confirma é o atendente, por ato explícito no painel, no lugar do botão do cliente
  - *Verificável:* QUANDO o atendente preenche o pedido, O SISTEMA DEVE criá-lo só depois de um ato explícito de confirmação, nunca ao preencher; e o pedido lançado nasce `RECEBIDO` e espera a T02, como o do canal. *Decisão do Rafael, 18/11/2026.*
- O total aparece discriminado antes de lançar — itens, taxa de entrega e desconto
  - *Verificável:* ANTES do ato de confirmação, O SISTEMA DEVE mostrar os itens com as opções e os preços, a taxa de entrega da área — ou a retirada —, o desconto de retirada, se a loja o oferece, e o total; e DEVE congelar exatamente esses valores.
- O pedido entra na mesma fila do painel, com a origem `BALCAO` — a do que chegou por telefone e a do que chegou no balcão
  - *Verificável:* QUANDO um pedido é lançado no painel, O SISTEMA DEVE gravá-lo com a origem `BALCAO` e DEVE mostrá-lo na mesma fila dos que chegam pelo canal.
- Lançar exige uma permissão própria, que nenhuma das permissões de H2.1 cobre
  - *Verificável:* QUANDO quem está no painel não tem a permissão de lançar, O SISTEMA NÃO DEVE mostrar a ação de lançar — o menu se monta a partir das permissões que o servidor respondeu (`docs/front/premissas-do-front.md`) —, e DEVE recusar com 403 se a rota for chamada assim mesmo.
- *Entra a partir do marco 3* (ADR-083)

Esta história existe porque o 7a faz do canal a entrada de pedido (ADR-075). **Sem ela, o
pedido que chega por telefone ou no balcão não tem história em marco nenhum**, e a mitigação do
§11 — *"painel e balcão continuam operando"* — seria falsa. Desde 17/11/2026 ela é também a
primeira porta por onde um pedido nasce, e entra com o marco 3, antes do 7a (ADR-083).

**H4.6** Como atendente, quero abrir a conta de uma mesa e ir somando os pedidos dela, para que quem come na loja peça quantas vezes quiser e pague no fim.
- A loja escolhe oferecer o consumo no local, ao lado da entrega e da retirada, com as formas de pagamento dele e a taxa de serviço, se cobrar
  - *Verificável:* QUANDO a loja liga o consumo no local, O SISTEMA DEVE exigir ao menos uma forma de pagamento para ele, e a taxa de serviço DEVE nascer em zero; e ENQUANTO ele estiver desligado, O SISTEMA DEVE recusar conta e pedido nessa modalidade.
- O atendente abre a conta com o nome ou o número da mesa
  - *Verificável:* QUANDO o atendente abre a conta de uma mesa que já tem conta aberta, O SISTEMA DEVE mostrar a que existe, e NÃO DEVE abrir outra.
- Cada vez que a mesa pede é um pedido novo, somado à conta, e ele vai para a mesma fila da cozinha com a mesa à vista
  - *Verificável:* QUANDO o atendente lança um pedido na conta, O SISTEMA DEVE criá-lo pela T01, sem endereço, sem taxa de entrega, sem desconto de retirada e sem pedido mínimo, e DEVE mostrar a mesa na fila, na tela da produção e na comanda da cozinha.
- A conta mostra, a qualquer hora, os pedidos, o subtotal, a taxa de serviço numa linha própria e o total
  - *Verificável:* QUANDO um pedido da conta é cancelado, O SISTEMA DEVE tirá-lo do subtotal e da taxa, e DEVE continuar mostrando-o, marcado.
- *Entra a partir do marco 3* (ADR-096); pagar e fechar a conta é a H5.4

A H4.6 se soma à H1.2, que o marco 1 entrega com a entrega e a retirada.

### E5 — Liquidação e troco

**H5.1** Como comerciante, quero registrar como cada pedido foi efetivamente pago.
- Momento do pagamento: online, na entrega, na retirada ou na conta da mesa
- **Método declarado** — o que o cliente disse que pagaria — registrado separadamente do **método liquidado** — o que de fato aconteceu
- Métodos presenciais: dinheiro; débito, crédito e vale na maquininha; Pix na entrega
- Não recebido é registro válido e explícito, nunca ausência de registro
- Encerrar o pedido é um toque: cada forma de pagamento é um botão, e o toque registra o pagamento e encerra (ADR-095)
  - *Verificável:* QUANDO o atendente toca numa forma de pagamento de um pedido que pode ser concluído, O SISTEMA DEVE gravar a liquidação, com o valor devido, a forma do botão e o responsável pela custódia — no Pix, usar a que nasceu com a cobrança —, e concluir o pedido na mesma transação; DEVE destacar a forma que o cliente declarou; e DEVE oferecer, à parte, pagar em duas formas, outro valor e não recebido. *Para o pedido de entrega, entra a partir do marco 6* (ADR-095). Com a maquininha ligada, vale a H5.6.
- Os pedidos que ficaram abertos aparecem numa lista só, e o painel avisa quando a loja fecha (ADR-095)
  - *Verificável:* QUANDO o atendente abre a lista, O SISTEMA DEVE mostrar todos os pedidos da loja que não terminaram, de qualquer status e de qualquer dia, o mais antigo primeiro, oferecendo em cada um só o que a tabela de transições permite no estado dele: encerrar, cancelar ou registrar a tentativa frustrada; o pedido de mesa se encerra pela conta (H5.4); e, QUANDO a loja fecha pelo horário e sobra algum, O SISTEMA DEVE destacar quantos são, sem impedir nada.

> Declarado e liquidado divergem no caso normal, não na exceção: o cliente pede dinheiro e acaba pagando no cartão porque o entregador não tinha troco. Um campo só destrói a informação de que era preciso levar troco — e com ela a medição de acerto do preparo de caixa.

**H5.2** Como comerciante, quero controlar o troco.
- Cliente informa para quanto precisa de troco; o sistema calcula e mostra ao entregador
- Valor informado menor que o total impede o fechamento do pedido, com pergunta de volta ao cliente
- Sobra por indisponibilidade de moeda é registrada como ajuste de arredondamento, não como gorjeta
- Gorjeta é campo próprio e explícito

**H5.3** Como comerciante, quero que Pix na entrega seja confirmado de verdade.
- Cobrança gera identificador próprio por pedido, com QR dinâmico
- **Comprovante em imagem apresentado ao entregador não confirma pagamento**
- Estado só passa a liquidado com a confirmação do provedor
- A tela do entregador mostra a situação de forma inequívoca, sem texto ambíguo

**H5.4** Como atendente, quero fechar a conta da mesa e receber de uma ou de várias pessoas.
- A conta pode ser dividida entre as pessoas da mesa
  - *Verificável:* QUANDO a conta é dividida, a soma das partes DEVE ser igual ao total da conta, até o centavo; e cada parte DEVE ter a sua forma de pagamento, pelo mesmo toque da H5.1.
- A taxa de serviço pode sair da conta, se o cliente não quiser pagá-la
  - *Verificável:* QUANDO o atendente tira a taxa, O SISTEMA DEVE recalcular o total antes de receber, e DEVE guardar que ela foi tirada e por quem.
- A conta só fecha com tudo registrado, e os pedidos dela terminam juntos
  - *Verificável:* ENQUANTO faltar parte sem registro de pagamento, ou de não recebido, O SISTEMA NÃO DEVE fechar a conta nem concluir pedido nenhum dela; e, QUANDO fecha, DEVE concluir todos na mesma transação.
- *Entra a partir do marco 4* (ADR-096)

**H5.5** Como atendente, quero registrar o que passou na maquininha sem misturar débito, crédito e vale.
- Débito, crédito e vale são três formas de pagamento, e a loja mostra só as que aceita em cada modalidade (ADR-099)
  - *Verificável:* QUANDO o atendente toca em uma das três, O SISTEMA DEVE registrar o valor como recebido pela loja, e não pelo entregador, e encerrar o pedido como a H5.1 manda, ou registrar a parte da conta da mesa (H5.4).
- O número do comprovante pode ser anotado, e nunca é obrigatório
  - *Verificável:* QUANDO o atendente não o informa, O SISTEMA DEVE encerrar assim mesmo; e NUNCA DEVE pedir nem guardar número de cartão.
- A soma do dia sai separada por forma, para comparar com o extrato da maquininha — *Entra a partir do marco 6*, com o alcance da H7.3

**H5.6** Como atendente, quero que o valor do pedido apareça sozinho na maquininha.
- A loja liga a maquininha dela, e o dinheiro cai na conta dela no provedor (ADR-099)
  - *Verificável:* QUANDO o atendente toca em débito, crédito ou vale com a maquininha ligada, O SISTEMA DEVE enviar o valor devido, e SÓ DEVE registrar e encerrar quando o provedor avisar que foi aprovado.
- Recusado, cancelado ou sem resposta não é pago
  - *Verificável:* QUANDO o provedor recusa, a cobrança expira ou a resposta não chega, O SISTEMA DEVE deixar o pedido aberto, com o motivo à vista, e DEVE oferecer tentar de novo, trocar a forma e registrar à mão.
- O mesmo pagamento não conta duas vezes
  - *Verificável:* QUANDO o aviso chega depois do registro à mão da mesma operação, O SISTEMA DEVE juntá-lo ao que já existe; e, QUANDO o pedido foi pago de outra forma ou em outra operação, DEVE registrar as duas entradas e a devolução devida (ADR-030).
- A loja que não liga a maquininha continua pela H5.5
- *Entra a partir do marco 8* (ADR-099)

### E6 — Entregadores e despacho

**H6.1** Como comerciante, quero cadastrar meus entregadores e como cada um é remunerado.
- Vínculo entre entregador e estabelecimento, com remuneração definida no vínculo
- Modelos: diária, comissão por entrega, diária mais comissão, taxa fixa por entrega
- O mesmo entregador pode atender duas lojas com regras diferentes

**H6.2** Como atendente, quero despachar o pedido para um entregador.
- Atribuição direta pelo painel, ou rodízio por ordem de retorno à loja
- O entregador vê endereço, itens, valor a receber do cliente e troco a levar
- Estados da entrega: atribuída, no estabelecimento, retirada, em trânsito, entregue, retornando, disponível na loja

**H6.3** Como comerciante, quero saber quem está com cada pedido e quem já voltou.
- Painel mostra entregador, pedido e estado atual
- Retorno à loja é estado registrado, não suposição

### E7 — Fechamento de expediente

> Marco central do produto. É a funcionalidade que sustenta a assinatura.

**H7.1** Como comerciante, quero abrir e fechar a jornada de cada entregador.
- Abertura registra fundo de troco entregue, horário e responsável
- Durante a jornada acumulam-se entregas concluídas, valores recebidos por método e adiantamentos
- Fechamento apura: dinheiro a devolver (= `saldoLiquido` negativo — **não** é a
  `Devolucao` da ADR-030, que é da loja para o cliente), divergência,
  remuneração devida e saldo líquido

**H7.2** Como comerciante, quero um extrato por entregador ao fim do dia.
- Créditos: diária, comissões, taxas fixas, gorjetas recebidas em cartão
- Débitos: dinheiro recebido em nome da loja, fundo de troco levantado, adiantamentos
- Resultado: valor a pagar ou a receber
- Extrato exportável e enviável ao entregador

**H7.3** Como comerciante, quero que o fechamento seja confiável.
- Jornada fechada não é editável; correção é lançamento de ajuste com autor, motivo e data
- Nenhum valor é contado duas vezes, mesmo com repetição de mensagem interna
- Total do dia por método bate com a soma das liquidações registradas

  > **Atendido apenas para entrega no MVP.** O fechamento consolida o que passou
  > por jornada de entregador; pedido retirado no balcão registra liquidação e
  > não gera lançamento, nem a conta da mesa. O total do estabelecimento — entrega, retirada, balcão e mesa
  > — depende do fechamento de caixa da loja, que está nomeado em
  > `docs/dominio/liquidacao.md` §10: é do `settlement-service`, e vem depois do marco 6, salvo se a rodada dele decidir o contrário (ADR-096).

**H7.4** Como comerciante, quero ver o que as minhas vendas dizem, para decidir o que comprar, que preço cobrar e quando abrir.
- Quanto vendi no dia, na semana e no mês, comparado com o período anterior (ADR-097)
  - *Verificável:* QUANDO quem tem a permissão de ver vendas abre a tela, O SISTEMA DEVE somar os pedidos concluídos das três modalidades, pelo `totalEfetivo` sem a gorjeta, com a taxa de entrega à parte, no dia operacional em que o pedido nasceu; DEVE dizer à parte quanto falta receber, com o Pix que espera confirmação separado do não recebido; DEVE comparar o dia com o mesmo dia da semana anterior até a mesma hora, e a semana e o mês com os anteriores até o mesmo ponto; e, se não houver período anterior, DEVE dizê-lo em vez de mostrar zero.
- O que mais sai e o que quase não sai
  - *Verificável:* QUANDO o lojista abre essa pergunta, O SISTEMA DEVE listar os produtos por quantidade e por valor, com os do cardápio que não venderam nenhum; e a pizza de dois sabores DEVE contar meia para cada sabor.
- Em que dia da semana e em que hora a loja vende mais, no fuso da loja
  - *Verificável:* PARA um pedido que nasceu às 01:30 de domingo, O SISTEMA DEVE contá-lo no sábado, à 01h, mesmo que ele tenha sido encerrado noutro dia.
- O que se deixou de vender: os cancelados, por motivo e valor, e o que acabou, em quantas vezes, e a hora em que acabou e voltou
  - *Verificável:* QUANDO um produto ou uma opção acaba e volta, O SISTEMA DEVE guardar as duas horas; e NÃO DEVE mostrar um valor de venda perdida, porque ninguém o sabe.
- Quantos clientes costumavam pedir e pararam
  - *Verificável:* O SISTEMA DEVE mostrar o número, e NÃO DEVE mostrar nome nem telefone. *Só se constrói depois da resposta do advogado* (`docs/operacao/revisao-juridica.md`, 3.2).
- Quem não tem a permissão de ver vendas não vê a tela, e a rota responde 403

A tela não substitui o fechamento: ela diz quanto se vendeu, e ele, quanto entrou pelas entregas (H7.3).

### E8 — Canal WhatsApp

**H8.1** Como cliente, quero pedir pelo WhatsApp sem instalar nada.
- Número próprio por estabelecimento
- Cardápio apresentado por lista interativa, com botões
- Confirmação de pedido por botão explícito, nunca por reação ou emoji
- Endereço e forma de pagamento coletados na própria conversa

**H8.2** Como comerciante, quero atender pelo WhatsApp mesmo sem inteligência artificial.
- Menu numerado determinístico atende o pedido recorrente de ponta a ponta
- Este modo permanece disponível como alternativa quando a interpretação automática falhar

**H8.3** Como plataforma, preciso controlar o custo do canal.
- Fluxo desenhado para o menor número de turnos possível
- Custo por pedido concluído acompanhado como indicador de produto
- Alerta quando o custo de uma conversa ultrapassa o limite configurado

### E9 — Atendimento assistido

**H9.1** Como cliente, quero ser entendido escrevendo do meu jeito.
- Interpretação de texto livre, áudio e localização
- Preço, disponibilidade, área de entrega e total vêm sempre do sistema — **a interpretação automática nunca calcula valor**
- Imagem nunca é aceita como comprovante de pagamento

**H9.2** Como cliente, quero falar com uma pessoa quando precisar.
- Escalonamento automático em: pedido explícito do cliente, duas tentativas sem resolver, valor acima do teto, **qualquer pergunta sobre alergia, restrição alimentar ou ingrediente**
- Fila de atendimento humano visível no painel, com tempo de espera e motivo
- Devolução explícita ao atendimento automático após a resolução
- Fora do horário comercial, resposta honesta em vez de silêncio

**H9.3** Como comerciante, quero que o atendimento tenha a cara da minha loja.
- Persona com nome, tom regional e memória do histórico do cliente
- Identificação como assistente virtual no primeiro contato, com resposta honesta se perguntado diretamente

### E10 — Obrigações fiscais

**H10.1** Como comerciante, preciso emitir documento fiscal do pedido.
- Emissão a partir do pedido concluído
- Contingência quando o serviço de emissão estiver indisponível
- *Entra a partir do marco 8*

---

## 7. Não-objetivos

Registrados explicitamente para evitar retorno em cada revisão de escopo.

| Fora do escopo | Motivo |
|---|---|
| Marketplace, descoberta e comparação entre lojas | O cliente do produto é o comerciante; intermediar a escolha do consumidor é outro negócio |
| Comissão sobre venda | Contraria o princípio de preço fixo e a proposta de valor |
| Pool competitivo de entregadores autônomos | O entregador pertence ao estabelecimento |
| Aplicativo nativo para consumidor | O canal é o WhatsApp; aplicativo compete por instalação |
| Rastreamento em mapa em tempo real | O comerciante conhece o entregador e o alcança por telefone; entra apenas se houver operação que justifique |
| Repasse financeiro e conciliação bancária | O produto registra o acerto operacional; não movimenta valor |
| Cobrança da assinatura do comerciante | A mensalidade é cobrada fora do produto, por provedor de cobrança recorrente, e o produto não guarda cartão nem boleto — não é o dinheiro dos pedidos, que é a linha de cima |
| Cupons, promoções e precificação dinâmica | Campos existem no modelo com valor neutro; regra fica para depois |
| Mapa de mesas, reserva, juntar mesas e trocar de mesa | A conta da mesa (H4.6 e H5.4) atende quem come na loja; o resto espera uma loja pedir |
| Operação em múltiplas cidades ou regiões | Fora do perfil-alvo inicial |
| Avaliações e reputação | Não resolve a dor que decide a compra |

---

## 8. Métricas de sucesso

### 8.1 Métricas de produto

| Métrica | Por que importa | Meta inicial |
|---|---|---|
| **Tempo de fechamento de expediente** | É a dor que vende o produto | Abaixo de 5 minutos, contra cerca de 30 no papel |
| **Divergência média de caixa por jornada** | Mede se o acerto ficou confiável | Queda mês a mês; próxima de zero no terceiro mês |
| **Pedidos com liquidação registrada** | Invariante de negócio | 100 % — qualquer valor abaixo indica furo no fluxo |
| **Pedidos concluídos sem intervenção humana no canal** | Define se o atendimento assistido funciona | Acima de 70 % dos pedidos recorrentes |
| **Pedidos perdidos por falta de resposta** | Dor direta do comerciante | Próximo de zero |
| **Retenção mensal do estabelecimento** | Mede se o produto substitui o caderno de fato | Acima de 85 % no terceiro mês |
| **Custo de canal por pedido concluído** | Define o piso do preço | Abaixo de R$ 0,35 |

### 8.2 Sinal de adoção real

O indicador mais honesto de que o produto pegou não é volume de pedidos: é **o comerciante fechar o expediente pelo sistema por cinco dias seguidos**. Enquanto ele conferir no papel em paralelo, o produto ainda não substituiu nada.

---

## 9. Modelo de negócio

**Assinatura mensal por estabelecimento**, sem percentual sobre venda.

O custo variável relevante é o canal de mensageria. A partir de 1º de outubro de 2026, respostas livres dentro da janela de 24 horas passam a ser tarifadas por mensagem — cerca de R$ 0,04 por mensagem enviada pela loja.

```
6 mensagens enviadas por pedido        ≈ R$ 0,24
50 pedidos/dia × 30 dias               ≈ R$ 360/mês por loja
```

Consequências para o produto, não apenas para a engenharia:

- **Menos turnos de conversa é requisito**, não refinamento. Listas e botões resolvem em uma mensagem o que texto livre resolve em quatro.
- O plano precisa comportar esse custo com margem, ou repassá-lo de forma transparente por faixa de volume. **Quem paga a Meta, a loja direto ou a assinatura, é decisão da rodada do 7a** (Rafael, 31/12/2026; ADR-075, emenda da R-26).
- Laço de conversa — interpretação ruim que gera vinte mensagens de esclarecimento — é risco financeiro, e por isso tem alerta próprio.

---

## 10. Marcos de entrega

Cada marco entrega valor operável, não uma camada técnica.

| Marco | Entrega | O comerciante consegue | Histórias |
|---|---|---|---|
| **1** | Conta, estabelecimento, equipe e permissões | Cadastrar a loja e o time, com poderes diferentes | H1.1, H1.2, H1.3, H2.1, H2.2 |
| **2** | Cardápio com opções e disponibilidade qualitativa | Publicar o cardápio e marcar o que acabou | H3.1, H3.2 |
| **3** | Painel de pedidos e ciclo de preparo | Receber e acompanhar pedidos numa tela, e somar a conta da mesa | H4.1, H4.4, H4.5, H4.6 |
| **4** | Liquidação presencial, troco e Pix confirmado | Registrar como cada pedido foi pago de verdade, e fechar a conta da mesa | H5.1, H5.2, H5.3, H5.4, H5.5 |
| **5** | Entregadores, vínculo, remuneração e despacho | Despachar e saber quem está com cada pedido | H6.1, H6.2, H6.3 |
| **6** | **Fechamento de expediente** | Fechar o dia com extrato por entregador, e saber o que as vendas dizem | H7.1, H7.2, H7.3, H7.4 |
| **7** | Canal WhatsApp determinístico — **o 7a vem logo depois do marco 3** (ADR-083) | Receber pedido pelo WhatsApp com menu numerado | 7a: H4.2, H8.1, H8.2 · 7b: H8.3 |
| **8** | Pagamento online, maquininha ligada e emissão fiscal | Cobrar antecipado, receber na maquininha sem digitar o valor e emitir documento | H5.6, H10.1 |
| **9** | Atendimento assistido e escalonamento — **vem antes do 8** (ADR-091) | Atender sozinho a maior parte dos pedidos | H9.1, H9.2, H9.3 |
| **10** | Controle quantitativo e substituição de item | Operar minimercado com contagem de estoque | H3.3, H4.3 |
| **11** | Rastreamento e telemetria — **condicionado pelo §7** | Mostrar a entrega no mapa | — |

**A ordem não é a dos números.** O marco 7 se parte em **7a** — o menu numerado de ponta a ponta,
até o pedido confirmado (ADR-075) — e **7b**, o resto. O 7a é executado **logo depois do marco 3**:
a primeira porta por onde um pedido nasce é o lançamento no painel, a H4.5, que entra com o marco
3 (ADR-083). O canal continua sendo a fundação do produto (P4); o que se constrói antes é a porta
que não depende de nada externo. Os números ficam como estão.

**A ordem inteira, desde 27/12/2026 (ADR-091):** 1 · 2 · 3 · 7a · 4 · 5 · 6 · 7b · 9 · 8, a nota · **primeira venda** · 10 · 11.
O pagamento online, que também é do 8, não segura a venda, nem a maquininha ligada (ADR-099).
O cardápio e a loja ganham edição antes da fatia 4 do marco 3 (ADR-090).

**A coluna "Histórias"** segue, nesta ordem: a anotação *"Entra a partir do marco N"* da própria
história; o recorte do 7a da ADR-075 §1; e o épico, para o resto — E1 e E2 no marco 1, E3 no 2, E4
no 3, E5 no 4, E6 no 5, E7 no 6 e E9 no 9. Critério que só se verifica com algo que um marco
posterior ao da história entrega leva a anotação *"Entra a partir do marco N"* — ou *"do 7a"* —,
dentro da história. **Posterior na ordem de construção, e não no número:** um critério do marco 4
que dependa da conversa não leva anotação, porque o 7a vem antes do 4. O marco 11 não tem história
escrita.

### 10.1 Ponto de parada com produto vendável

**Ao fim do marco 6 existe produto completo.** A loja cadastra equipe e cardápio, recebe e prepara pedidos, despacha com entregador próprio, registra como cada pedido foi liquidado e fecha o expediente com extrato. Nenhum marco posterior é necessário para que isso funcione, e a dor que decide a compra já está resolvida.

Os marcos 7 a 9 ampliam o alcance — trazem o pedido para dentro do canal onde ele já nasce. Os marcos 10 e 11 abrem segmentos novos.

**Emenda de 18/10/2026.** Com a ADR-075, o 7a vem antes do marco 3, e o canal deixa de ser
ampliação: ele é a entrada de pedido do produto, como a P4 do §5 já dizia. *"Ao fim do marco 6
existe produto completo"* continua verdadeiro — e passa a incluir o 7a e a H4.5, o lançamento
manual. *"Os marcos 7 a 9 ampliam o alcance"* vale para o 7b, o 8 e o 9.

**Emenda de 17/11/2026.** Com a ADR-083, a H4.5 entra com o marco 3 e o 7a vem logo depois dele.
*"Ao fim do marco 6 existe produto completo"* continua verdadeiro, e continua incluindo o 7a e a
H4.5. O canal continua sendo a entrada de pedido do produto, como a P4 diz; a primeira entrada a
ser construída é a do painel.

**Emenda de 27/12/2026.** Com a ADR-091, ao fim do marco 6 a loja opera, e ainda não se vende: a primeira
venda espera o atendente do 9 e a nota do 8. O título desta seção vale para a operação completa, e não para o começo da venda.

---

## 11. Riscos de produto

| Risco | Impacto | Mitigação |
|---|---|---|
| **Comerciante volta ao papel na primeira semana** | Perda do cliente | Fechamento de expediente entregue cedo; sem treinamento obrigatório; operação inteira pelo celular |
| **Regra de preço do canal muda de novo** | Margem comprimida | Fornecedor atrás de camada substituível; menos turnos por desenho; custo por pedido monitorado |
| **Interpretação automática erra valor ou pedido** | Prejuízo e desconfiança | Valor nunca vem da interpretação; confirmação por botão; escalonamento obrigatório em alergia e restrição |
| **Trote no pedido presencial** | Prejuízo direto do comerciante | Confirmação ativa na conversa; teto de valor para cliente sem histórico; bloqueio por reincidência |
| **Entregador contesta o acerto** | Atrito e abandono do recurso | Extrato imutável, com lançamentos rastreáveis e correção por ajuste, nunca por edição |
| **Dependência de um único canal externo** | Interrupção total do recebimento | Canal é a entrada de pedido do produto (ADR-075), e por isso o risco é maior do que esta linha dizia. A mitigação é a **H4.5**, o lançamento manual no painel: com ela, o pedido que chega por telefone ou no balcão entra na mesma fila. Desde a ADR-083 ela entra com o marco 3, antes do canal: o balcão e o telefone têm entrada desde o primeiro pedido. |
| **Dados pessoais em conversa** | Exposição regulatória | Retenção definida por tipo; áudio com prazo curto; exclusão que alcança a conversa; contrato com o provedor de interpretação |
| **O cliente passa a pedir por um agente pessoal, e não na conversa com a loja** | O canal deixa de ser onde o pedido nasce, e a P4 cai | Várias portas e uma fila só, desde a H4.5; valor sempre da cotação; a loja é nomeada por quem pede, nunca sugerida; o que vende o produto continua sendo o fechamento |

---

## 12. Requisitos não funcionais

Detalhados no documento de arquitetura; resumidos aqui pelo que afeta a experiência.

- **Confiabilidade financeira.** Nenhuma entrega, retirada ou conta de mesa é concluída sem liquidação registrada, com método efetivo, valor efetivo e responsável pela custódia identificados.
- **Isolamento entre estabelecimentos.** Nenhum dado atravessa a fronteira de uma loja, mesmo com o identificador conhecido.
- **Continuidade.** Falha do canal externo não impede operar pelo painel e pelo balcão.
- **Uma regra, várias portas.** O painel, a conversa e qualquer porta para outro sistema — MCP, API, webhook ou integração própria — chamam a mesma regra de negócio. Quem é de fora e age pela loja entra com a permissão que ela deu (ADR-098).
- **Desempenho percebido.** O painel responde em pico de pedidos; a fila é a tela mais otimizada do produto.
- **Privacidade.** Endereço, telefone e conteúdo de conversa tratados como dado pessoal, com retenção por finalidade.
- **Auditoria.** Alterações em produto, preço, equipe, pedido e liquidação são rastreáveis.

---

## 13. Glossário de negócio

| Termo | Significado |
|---|---|
| **Estabelecimento** | A loja. Unidade de isolamento de dados, equipe e cardápio |
| **Vínculo** | Relação entre uma pessoa e um estabelecimento, com papel e permissões próprios |
| **Modalidade** | Entrega, retirada no balcão ou consumo no local |
| **Conta da mesa** | O que uma mesa pediu e falta pagar: um ou mais pedidos, e a taxa de serviço |
| **Momento do pagamento** | Online, na entrega, na retirada ou na conta da mesa |
| **Método declarado** | O que o cliente disse que pagaria |
| **Método liquidado** | O que de fato aconteceu |
| **Liquidação** | Registro de que um pedido foi pago, com método, valor e responsável pela custódia |
| **Custódia** | Responsabilidade por valor recebido fora da plataforma — em regra, o entregador |
| **Jornada** | Turno de um entregador num estabelecimento, com abertura, movimento e fechamento |
| **Divergência** | Diferença entre o esperado e o apurado no fechamento da jornada |
| **Disponibilidade qualitativa** | Estado do produto — disponível, acabando, esgotado hoje — sem contagem de saldo |
| **Área de entrega** | Bairro ou faixa de CEP atendido, com taxa própria |
| **Ajuste** | Lançamento que corrige um valor sem apagar o original |
