# ADR-092 — A loja corrige o que o cadastro gravou

- **Status:** aceita · **emendada em 27/12/2026**: as cinco rotas têm tela (W-L)
- **Data:** 27/12/2026
- **Rodada:** E-11
- **Relacionada:** ADR-090 (o que se cadastra se corrige), ADR-060 (a loja nasce por rota), ADR-080 (o mínimo e
  o desconto ganham rota — emendada por esta), ADR-011 (a autorização por permissão — emendada), ADR-025 (o fuso
  — emendada), ADR-029 (a prova de titularidade — emendada), ADR-013 (dado pessoal), ADR-046 (a varredura da
  abertura), ADR-073 (o molde); H1.2, critério 1.2i

## Contexto

**A ADR-090 decidiu que a loja ganha edição, e deixou duas perguntas ao Rafael:** o documento e o fuso. O
`merchant` alterava horário, pedido mínimo, desconto de retirada e áreas; nome, documento, telefone, endereço,
bairro, fuso, tipo de operação, modalidades, pagamento e troco ficavam como o cadastro gravou.

**As duas respostas, de 27/12/2026:** o documento **se corrige, com histórico, e só pelo administrador**; o fuso
**só muda com a loja fechada**.

**E mais quatro, do mesmo dia, sobre o que esta ADR propunha:** só o administrador **vê** o documento, além de só ele
o trocar; loja pausada não conta como fechada; sem retirada, o desconto dela volta a zero; e o telefone muda sem
histórico até o primeiro gatilho abaixo.

**E a edição das modalidades abre um buraco que não existia.** A gravação é do agregado inteiro. Duas alterações
simultâneas, lidas ao mesmo tempo, gravavam uma por cima da outra — e, com as modalidades editáveis, podem deixar
a loja sem modalidade nenhuma: uma aba tira a retirada, a outra tira a entrega, e cada uma apaga a sua. O
agregado recusa a M12 na volta do banco, e a loja deixa de ser lida.

## Decisão

### 1. Cinco sub-recursos de `/settings`, no molde da ADR-073

`GET` e `PUT`, sob `CONFIGURAR_LOJA`, cada um substituído inteiro, e nenhum publica evento:

| Sub-recurso | O que carrega |
|---|---|
| `dados-da-loja` | nome, telefone, endereço e bairro |
| `documento` | o documento em vigor e, na leitura, o histórico das trocas |
| `fuso-horario` | o fuso |
| `modalidades` | o tipo de operação e a matriz de modalidades e formas de pagar |
| `troco` | o fundo máximo, e se aceita pedido sem troco disponível |

As recusas são as do cadastro, com as mesmas frases: o mesmo dado, recusado do mesmo jeito.

### 2. O documento: só o administrador, e com histórico

**Ler e trocar o documento exige `CONFIGURAR_LOJA` e o papel de `ADMINISTRADOR`.** A ADR-011 recusa autorizar por
papel no lugar da permissão, e aqui a permissão continua exigida: o papel **estreita**. A razão é a única que o papel
já tinha — *"o papel existe para impedir escalada"* (`estabelecimento.md` §2). O documento faz parte do cadastro contra o
qual a titularidade se confere, e a recuperação promove a administrador (ADR-029 §3 e §4). Sozinho ele não prova nada,
porque é público; mas um colaborador que o trocasse pelo próprio faria o cadastro bater com ele.

**Cada troca grava uma linha em `troca_de_documento`**, na mesma transação: o que saiu, quem trocou e quando.
Somente-inserção. O mesmo documento, com outra máscara, não é troca.

### 3. O fuso: só fora do horário de funcionamento

Com uma faixa em curso, a troca é **409**, com a frase que diz o que fazer. **A pausa não conta como fechada**: ela
acontece dentro de um expediente. Loja sem horário troca quando quiser, e o mesmo fuso não é troca.

**O expediente não duplica:** a faixa começa numa hora civil, e o dia operacional dela é o mesmo em qualquer fuso. Só se
perde a abertura de uma faixa mais curta que o salto do relógio, e quem reativa o que acabou é a abertura seguinte. Se o relógio novo puser a loja de volta numa faixa já aberta, a varredura acha a abertura daquele
dia já publicada (ADR-046).

### 4. As modalidades levam junto o que depende delas

A que fica mantém o pedido mínimo; a que entra começa em zero; a que sai leva o mínimo (M17). **Sem retirada, o
desconto de retirada volta a zero**: guardado, ele viraria ativo sozinho no dia em que a retirada voltasse — é o
argumento com que a M17 recusa o mínimo de modalidade não aceita. As áreas de entrega ficam: cada uma tem o seu
*ativa*, e a cotação confere a modalidade antes da área.

### 5. Toda alteração da loja entra em fila

O `EstabelecimentoRepositorio` ganha o `buscarParaAlterar`, que trava a linha da loja antes de lê-la, na forma que a
equipe já usa. **As quatro alterações que existiam passam a usá-lo**, e as cinco novas nascem com ele: sem todas, uma
que não esperasse apagaria o que a outra gravou.

## Consequências

**A ADR-080 se apoiava em que nenhuma rota muda as modalidades, e agora uma muda.** O mínimo para uma modalidade que
saiu continua **400**, e a tela relê o mínimo e o desconto depois de salvar as modalidades.

**O telefone da loja muda sem histórico**, por decisão do Rafael, de 27/12/2026. O recuperador não vê que ele mudou, e
o canal da loja é um dos segundos elementos da prova (ADR-029 §3). O primeiro é o documento do titular batendo com o
cadastro, e o do cadastro tem histórico: o telefone sozinho não recupera nada. O primeiro gatilho abaixo é este.

**O histórico guarda documento antigo, e o de um MEI é CPF** — ou, num erro de digitação, o CPF de outra pessoa. É o
custo aceito do histórico. Ele não vai ao log, só o administrador o lê, e quem o trocou está identificado (ADR-013
§6). O prazo dele não está na tabela da ADR-013: o segundo gatilho é este.

**A criação da loja recusa texto maior que a coluna.** Um nome com mais de 120 caracteres passava do DTO e caía no
banco, como 500; agora é 400 nas duas rotas. O fundo de troco maior que a coluna, também: o teto é o tamanho dela, e não
um limite de negócio.

**Loja que nunca fecha não troca o fuso direto.** Tira o horário, troca, e põe o horário de volta.

## Alternativas consideradas

**Um `PUT` só, com o cadastro inteiro.** Uma tela, uma rota. **Recusada:** o documento e o fuso têm regra própria, e
um corpo que mistura os dez campos recusaria o nome certo por causa do fuso na hora errada.

**Uma permissão nova para o documento.** **Recusada:** permissão se concede, e esta não pode ser concedida a quem não
administra a loja — é a escalada que a Decisão 2 impede.

**Não deixar trocar o documento**, e mandar abrir outra loja. **Recusada pelo Rafael em 27/12/2026:** o erro de
digitação custaria o cardápio inteiro.

**Trocar o fuso a qualquer hora.** **Recusada pelo Rafael em 27/12/2026:** moveria o começo e o fim do expediente em
curso.

**`@Version` na loja, com recusa a quem gravou por último.** É o que não pede cadeado. **Recusada:** duas alterações
de blocos diferentes da mesma tela não estão em conflito, e a segunda pessoa receberia um erro sem ter o que
corrigir. A fila as aceita, as duas.

## Gatilho escrito

**A primeira loja que aceitar usar o produto, ou o primeiro pedido de recuperação de uma loja, o que vier antes.** Aí se
decide se o telefone ganha histórico, e o procedimento diz quanto tempo uma troca de documento ou de telefone precisa
ter para a prova valer.

**O primeiro comerciante que pedir a exclusão dos dados dele.** Aí a tabela de prazos da ADR-013 ganha a linha do
histórico do documento.

## Emenda de 27/12/2026, W-L — as cinco rotas têm tela

Os cinco sub-recursos estão na **Configuração da loja** (ADR-082, emenda desta data), e a tela relê o mínimo e o desconto
quando uma modalidade entra ou sai, e não a cada gravação, como as Consequências diziam. O caso que fica sem releitura está
na emenda da ADR-082.
