# Proposta — o cardápio por link: a vitrine de uma loja, e o pedido na conversa

- **Status:** **proposta. Não é ADR, não está no índice, não vale como decisão** — salvo as
  escolhas do Rafael na §2 e na §2.1, que a ADR do 7a lê como decididas. **A §2.1, de 31/12/2026, troca a forma da §2**
- **Data:** 12/12/2026 · **entrou no repositório na R-19**
- **Nasce de:** uma pergunta do Rafael, de 23/11/2026 — *como vender o produto, e se ele pode ter um
  cardápio digital que o comerciante divulgue pelo WhatsApp* —, conferida contra o repositório em
  `4819195`, e de novo em `e1e7006`
- **Só pode virar ADR depois de:** o gatilho do fim disparar — a primeira rodada que desenhar o 7a

---

## 1. O que o repositório já diz

| O que | Onde |
|---|---|
| **A funcionalidade que vende o produto não é o cardápio digital**: é o fechamento de expediente | `PRD.md`:9 |
| **Não somos um marketplace**: o comerciante é o cliente; o consumidor é usuário | `PRD.md`:11 e o §7, *"Marketplace, descoberta e comparação entre lojas"* (:336) |
| **Não há aplicativo nativo para o consumidor**: o canal é o WhatsApp, e aplicativo compete por instalação | `PRD.md`:339 |
| **Não existe carrinho**: o rascunho do pedido é da conversa | ADR-006 §1; `premissas-do-front.md`, a linha da **P4** |
| **No canal, o cardápio é uma lista interativa com botões**, num número próprio por loja | H8.1, `PRD.md`:290 e :291 |
| **A imagem, o rascunho escondido e o esgotado não oferecido** entram a partir do 7a | `PRD.md`:154, :157 e :162 |
| **O cardápio de quem compra entra pela porta da ADR-018**, e não pela rota do painel | razão, linha 69 (ADR-068) |
| **A leitura do cardápio para o canal não tem rota**: o que a porta da ADR-018 ganhou em código é a cotação, `POST /internal/merchants/{estabelecimentoId}/catalog/quote`, com o token do portador; a linha 69 do razão espera a leitura | ADR-068, emenda de 22/11 (:160); ADR-088:27; razão, linha 69 |
| **O canal sem portador tem uma contradição aberta**: ou a cotação sai de `/internal/`, ou `/internal/` passa a ter duas espécies de rota | ADR-054:118 e :119; razão, linha 48 |
| **O recorte do 7a é o da ADR-075 §1**, e a pergunta *"O recorte da §1 está certo?"* continua aberta para a rodada que escrever o 7a | ADR-075 §1 (:44 a :52), a pergunta 1 (:108) e a emenda de 17/11 (:131 e :132) |
| **Já existe uma página pública neste front**: a do convite, fora do `ExigeSessao`, que mostra o mínimo | ADR-070 §4; `premissas-do-front.md` §2.2 |
| **O gateway já tem rota pública de leitura**: o `GET` do convite, sem token | `SecurityConfig` do gateway |
| **Rota exposta à internet pede limite de taxa**, e o gateway não tem um | razão, linha 16, que cita a ADR-012; nenhum `RequestRateLimiter` no gateway |

## 2. O que o Rafael escolheu

**A forma: a vitrine de uma loja, com o botão que abre a conversa.** O cliente recebe um link — no
status do WhatsApp, no grupo do bairro, na sacola —, vê o cardápio daquela loja com os preços e o que
acabou, e toca em *"Pedir no WhatsApp"*. A conversa abre, e **o pedido nasce nela**, como a P4 e a
ADR-006 decidiram. O link é **de uma loja**, nunca uma lista de lojas: a P3 e o §7 do PRD continuam.

**Quando: no 7a, junto com o canal.** O botão abre a conversa com o número da loja no canal (H8.1),
e o link complementa a lista com botões — não a substitui. Segue a ordem da ADR-083, e as três
anotações *"Entra a partir do 7a"* do PRD continuam valendo. **A vitrine não está na lista da
ADR-075 §1**, e a mesma ADR deixa aberta a pergunta *"O recorte da §1 está certo?"* (:108) — a
emenda de 17/11 a mantém aberta (:132). **É por essa pergunta que a vitrine entra**, na rodada que
escrever o 7a.

**O que isto é no negócio:** a porta de entrada da venda. É a parte que o comerciante entende sem
explicação e usa no primeiro dia. **O que o faz ficar** é o painel de pedidos (marco 3) e o
fechamento de expediente (marco 6) — o `PRD.md`:9 não muda.

### 2.1 · O que o Rafael trocou em 31/12/2026: o cliente monta no link e confirma na conversa

**O que o fez reabrir:** as telas de uma loja do bairro, num sistema concorrente, com o link na página dela no Instagram. O cliente
escolhe pelas fotos e fecha ali mesmo. Na forma da §2, ele veria as fotos e repetiria tudo na conversa.

**A forma nova, em três passos:**

1. **Na página**, o cliente escolhe os itens e as opções, a entrega ou a retirada, o bairro, que já mostra a taxa, e a forma de pagar.
   Sem cadastro.
2. **Ele toca em enviar**, e o WhatsApp abre com o nome da loja e **um código curto**, e nunca com os itens ou o preço. A mensagem não sai sozinha: ele
   aperta enviar.
3. **Na conversa**, o sistema lê o código, pede o endereço ou oferece o de sempre, refaz a cotação e manda o resumo com o botão de
   confirmar. O pedido continua nascendo do toque no botão (`conversa.md` §5).

**São duas portas para o mesmo pedido.** Quem começa na página pode perguntar na conversa sem perder a escolha, quem começa na conversa
pode abrir o link com o que já escolheu, e quem não quiser link nenhum fecha tudo na conversa. *Ter robô e link não é diferença, porque
o concorrente tem os dois. A diferença é o pedido ser um só.*

**O pedido montado e não enviado ganha um lembrete, já no 7a** (Rafael, 31/12/2026), depois de 5 minutos:

| De onde o cliente veio | O lembrete | O que custa |
|---|---|---|
| da conversa, que lhe mandou o link | uma mensagem livre, dentro da janela de 24 horas | R$ 0,035 |
| de fora, sem dizer o número | a própria página, quando ele voltar: *"continue de onde parou"* | nada |
| de fora, e deu o número com permissão | um modelo aprovado pela Meta | cerca de R$ 0,32, por fonte de terceiros |

- **O número se pede quando o primeiro item entra no pedido**, e não na abertura nem no fim (Rafael, 31/12/2026). Na abertura, quem só
  queria olhar pode desistir, e não há pedido para lembrar; no fim, perde-se quem parou no meio. *Não se achou dado que compare os três
  momentos: a medição dos montados e não enviados é que confirma ou corrige.*
- **O número é opcional, e o campo é a permissão:** *"Quer que a gente guarde seu pedido e te lembre no WhatsApp?"*, com um *"Agora
  não"* ao lado. A
  [política da Meta](https://whatsappbusiness.com/pt-pt/policy/) exige a permissão **antes** do primeiro contato, e a
  [página de preços](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) dá o lembrete de carrinho como
  exemplo de *marketing*. *A LGPD, sobre esse número, é pergunta para o advogado.*
- **Um lembrete por pedido, e nenhum com a loja fechada.** É regra de tempo. Um modelo que aprenda quem lembrar pede um histórico que só
  a loja em uso produz.

**O que a página mostra a mais:** o logo, a capa e os destaques da loja; *"fechada, abre às 18h"* desde o começo; e, na opção sem foto,
só o nome e o preço.

**Os dois riscos:**

- **o WhatsApp não abrir de dentro do Instagram.** O Rafael testou num iPhone, em 31/12/2026, e abriu; o Android não foi testado. Se não
  abrir, a página mostra o código e o número da loja;
- **o cliente montar e não enviar.** Mede-se quantos montam, quantos enviam e quantos confirmam. Se muitos pararem no meio, fechar tudo
  na página volta à mesa.

**O que a ADR do 7a resolve a mais:**

- **a ADR-006 ganha emenda:** a montagem existe antes da conversa. Ela guarda só identificadores, sem nome nem endereço, com prazo curto,
  e vira o rascunho quando a mensagem chega. O número do lembrete, se vier, é dado pessoal e tem prazo próprio (ADR-013);
- **o resumo cabe em 1.024 caracteres** na
  [mensagem com botão](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/interactive-reply-buttons-messages);
  pedido grande pede duas mensagens;
- **o consumo no local continua fora do canal** (ADR-096, Decisão 5);
- **o código não escolhe a loja:** ela continua vindo do número de destino (`conversa.md`, V6), e o código de uma montagem de outra
  loja responde como inexistente;
- **a P4 e a H8.1**, que põe a forma de pagamento *"na própria conversa"*, ganham emenda, ou a razão escrita de não mudarem;
- **o `CLAUDE.md`, a ADR-021 e o `premissas-do-front.md`** dizem que não há carrinho, e mudam na mesma alteração;
- **a página passa a gravar.** A §4 só previa leitura: o limite de taxa vale também para a escrita, e a montagem pode ter um telefone;
- **a base legal do número** (ADR-013 §2), e como ele é alcançado e apagado sem um `contatoId` (ADR-013 §6);
- **o endereço de sempre** depende da H9.3, do marco 9;
- **o lembrete de R$ 0,32** quase consome sozinho a meta do PRD §8.1, de menos de R$ 0,35 de canal por pedido.

## 3. A alternativa recusada

> **Reaberta em parte em 31/12/2026 (§2.1).** Montar no link passa a valer. **Mandar os itens e o preço dentro da mensagem continua
> recusado:** a mensagem leva só o nome da loja e o código, e quem precifica é a cotação.

**O cliente monta o pedido no link e manda a mensagem pronta.** Recusada: é carrinho com outro nome —
a montagem sai da conversa, e a ADR-006 e a P4 dizem que o rascunho é dela. *Se um dia valer, a ADR
que a aceitar emenda a P4 e a ADR-006 primeiro; não entra por uma tela.*

## 4. Candidatos que a ADR do 7a deve pesar — nenhum decidido

- **A leitura:** **a leitura do cardápio para o canal não tem rota** (ADR-068, emenda de 22/11) —
  o que existe da porta da ADR-018 é a cotação, interna e com o token do portador (ADR-088:27). A
  rota da leitura nasce com o 7a, e a vitrine pede que ela seja lida por quem abre um link no status
  do WhatsApp, sem token: uma rota **pública** de leitura no `catalog`, como a do convite no
  `merchant` (ADR-069 §2), com só o que a vitrine mostra. A ADR do 7a diz também se essa é a leitura
  que a linha 69 do razão espera, ou uma segunda; e resolve junto a contradição do canal sem
  portador (ADR-054:118 e :119; razão, linha 48), que a conversa precisa para cotar. A ADR-018 já
  fala de *"cache curto"* para o catálogo público (:129 e :130). **Os cuidados:** só produto `ATIVO`
  (o rascunho não aparece, `PRD.md`:157); o que acabou não é oferecido (`PRD.md`:162) — esconder, ou
  mostrar como *"acabou hoje"* sem botão, é escolha da ADR; e nenhum dado de pessoa. **E o preço da
  vitrine não é o confirmado:** o `conversa.md` já trata o cardápio como *"Vitrine, não contrato"*
  (§10), e a conversa cota de novo e reconfirma se o preço mudou (§5, `PRICE_CHANGED`). Mas o cache
  põe na vitrine um preço de *"segundos atrás"*, como o §10 aceita para a listagem — mais, se a
  invalidação por evento falhar —, e um preço que a loja já trocou ainda aparece; o Código de Defesa do
  Consumidor trata a oferta suficientemente precisa como vinculante (informação, não parecer
  jurídico): o prazo do cache é escolha da ADR com isso na frente.
- **A página:** a segunda página sem sessão deste front que não é login nem cadastro, depois da do convite (a tela, ADR-070:136), ou uma página à
  parte. **O cuidado:** o front é um só — o mínimo da ADR-016, que vira PWA na 15.B —, e a página
  pública não pode carregar a sessão do painel.
- **O endereço:** o `estabelecimentoId` na URL, ou um nome curto da loja. **O cuidado:** nome curto é
  campo novo, com unicidade, e quem o escolhe.
- **O botão:** abre a conversa com o número da loja no canal. **O cuidado:** a mensagem que ele
  preenche leva só o nome da loja e o código da montagem (§2.1) — nunca itens, ou volta a ser a forma recusada da §3.
- **A loja aberta ou fechada:** a resposta da operação existe, mas é interna (ADR-087;
  `premissas-do-front.md` §6). A página pública precisa de outra porta, ou não diz.
- **O limite de taxa:** a página é a primeira rota pública de leitura de cardápio, e o primeiro ambiente
  exposto já pede o limite (razão, linha 16).
- **A imagem do produto** (`PRD.md`:154, *"a imagem serve a quem compra"*): a foto **real**, tirada
  pelo comerciante, é o padrão. **O cuidado:** uma imagem gerada por IA no lugar da foto mostra um
  prato que não existe — o cliente que recebe outra coisa tem motivo de reclamação, e isso pode tocar
  a regra do Código de Defesa do Consumidor sobre publicidade enganosa (informação, não parecer
  jurídico). A geração por IA — a Meta oferece o Muse Image, de julho de 2026 (fato externo, não
  conferido neste repositório) — entra, se entrar, só
  para **tratar a foto real** (fundo, luz, recorte), para **arte de divulgação identificada como
  ilustração**, ou para uma **imagem genérica de categoria** quando a loja não tem foto, sem passar
  por foto do produto. Os termos de uso comercial e de rotulagem da API se conferem na fonte antes da
  ADR.

## Gatilho escrito

**A primeira rodada que desenhar o 7a.** Aí esta proposta é lida contra o repositório daquele dia — o
§1 reconferido — e vira ADR, com a forma e o momento da §2 e da §2.1 já decididos e os candidatos da §4
escolhidos, ou é recusada.
