# ADR-090 — O que se cadastra se corrige; o que aconteceu se ajusta

- **Status:** aceita · **emendada em 27/12/2026**: o olho da senha veio com as telas da loja (W-L)
- **Data:** 27/12/2026
- **Rodada:** R-22
- **Relacionada:** ADR-077 (o grupo e a opção ganham rota — emendada por esta), ADR-064 (a categoria só
  cria e lista), ADR-065 (o produto nasce por rota), ADR-060 (a loja nasce por rota), ADR-018 (o item
  congelado), ADR-029 §3 (a prova de titularidade), ADR-025 (o fuso da loja), ADR-011 (as permissões);
  H1.2, H3.1, H3.2 e H7.3

## Contexto

**Em 13/12/2026 o Rafael andou as telas dos marcos 1 e 2 como um lojista andaria**, e não achou como
consertar um erro de digitação. Pediu que tudo o que o comerciante cadastra seja editável, com
prioridade. **Medido em `6d63e3c`:**

- **no `catalog`**, produto, grupo, opção e categoria se criam e não se alteram. O `ProdutoController` tem
  rota para criar, ler, publicar, tirar do ar e marcar disponibilidade, e nenhuma que mude nome, descrição,
  seção ou preço. A ADR-077 já registra a parte dela: *"Nada se corrige nem se remove."* (:79);
- **no `merchant`**, o `ConfiguracaoDaLojaController` altera horário, pedido mínimo, desconto de retirada e
  áreas. Nome, documento, telefone, endereço, bairro, fuso, tipo de operação, modalidades, pagamento e
  troco ficam como o cadastro gravou;
- **no `identity`**, a senha não se troca.

**E a edição esbarra numa permissão.** Marcar o que acabou exige `ALTERAR_PRODUTO`
(`MarcarDisponibilidadeService`:139), e o `PRD.md`:65 diz do atendente que *"Não deve ter permissão para ver
faturamento nem alterar preço"*. Uma rota de alterar produto sob a mesma permissão daria o preço a quem só
marca a calabresa.

## Decisão

> **O que o comerciante cadastra, ele corrige. O que já aconteceu não se edita: corrige-se com um ajuste,
> com autor, motivo e data.**

*Decisão do Rafael, de 24/12/2026.*

1. **Cadastro** é o que a loja declara sobre si e sobre o que vende: os dados da loja, a configuração, a
   categoria, o produto, o grupo e a opção. **Fato** é o que já aconteceu: o pedido, a liquidação, o
   lançamento e a jornada fechada. O fato segue a regra que já tinha — *"Jornada fechada não é editável;
   correção é lançamento de ajuste com autor, motivo e data"* (`PRD.md`, H7.3), e as invariantes 4 e 5 do
   `CLAUDE.md`. **Corrigir o cadastro nunca muda um fato:** o preço novo vale para a próxima cotação, e o
   pedido guarda o dele (ADR-018).
2. **O cardápio e a loja ganham edição antes da fatia 4 da ADR-086**, cada um na sua rodada, com rota e
   tela. A ADR-077 pede *"a regra do que uma correção pode mudar num produto publicado"*: **quem a escreve é a
   rodada do cardápio**, com a forma que a ADR-077 já usa — no produto `ATIVO`, a escrita recobra as
   invariantes da publicação.
3. **Marcar o que acabou ganha permissão própria**, que não deixa alterar o produto. Quem tem
   `ALTERAR_PRODUTO` continua marcando: ninguém perde acesso. O nome dela e quem já existia são da rodada do
   cardápio.
4. **Dois campos da loja não são campos comuns**, e a rodada da loja pergunta ao Rafael a regra de cada um:
   o **documento**, que faz parte do cadastro contra o qual a titularidade se confere (ADR-029 §3), embora sozinho
   não prove nada: ele é público, e a prova pede também *"um elemento que só quem opera a loja controla"*; e o **fuso**, que decide a que dia uma hora pertence (ADR-025).
5. **A senha vem depois, e antes do primeiro lojista:** mostrar a senha digitada, no cadastro e no login, e
   trocá-la com a sessão aberta. *"Esqueci minha senha"* não entra: pede um canal que entregue o código ao
   cliente, e hoje ele se lê no banco (`como-subir-local.md` §4).

**Os critérios novos** entram no PRD nesta data, e nas tabelas de `docs/marcos/`: um na H1.2, três na H3.1 e um
na H3.2.

## Consequências

**O marco 1 e o marco 2 ganham critérios, e ficam mais longe de fechar.** É o custo aceito: um cardápio cujo
preço não muda não está pronto.

**A linha 106 do razão disparou:** a condição dela é *"a primeira pessoa que pedir para corrigir um grupo ou uma
opção já criados"*, e a pessoa pediu.

**O preço do tamanho é o acréscimo da opção.** Sem corrigir a opção, mudar o preço da pizza mudaria todos os
tamanhos juntos: o produto e a opção se corrigem na mesma rodada.

**Renomear uma seção já estava no razão**, nas linhas 57 e 58, à espera da primeira tela que a renomeasse. O pedido veio
antes da tela. As duas ficam como estão nesta rodada, e a do cardápio diz o que resta delas.

**Remover não é corrigir.** Tirar uma opção para sempre (linha 107) e apagar uma categoria com produtos (linha
63) continuam esperando quem peça.

## Alternativas consideradas

**Tirar do ar e cadastrar outro.** É o que dá para fazer hoje. **Recusada como resposta:** o errado fica no painel,
e a pizza de preço novo é outro produto para qualquer relatório.

**Deixar a edição para depois do marco 3.** **Recusada pelo Rafael em 24/12/2026**, para o
cardápio e a loja; aceita para a senha (Decisão 5).

**Uma permissão só para marcar e alterar.** **Recusada:** contraria o `PRD.md`:65.

## Gatilho escrito

**A primeira loja que aceitar usar o produto, no piloto ou pagando.** Antes dela entram os dois itens da senha, da
Decisão 5: mostrar a senha digitada e trocá-la com a sessão aberta.

## Emenda de 27/12/2026, W-L — o olho da senha veio antes

**O Rafael pediu o olho junto das telas da loja, em 27/12/2026.** Mostrar a senha digitada, no login e no cadastro da conta,
está feito: ela nasce escondida, o olho a mostra, a escolha não é guardada, e enviar o formulário a esconde de novo.
Mostrada, ela não passa pelo corretor ortográfico do navegador. **Trocar a senha com a sessão
aberta continua** como a Decisão 5 a deixou, antes do primeiro lojista.
