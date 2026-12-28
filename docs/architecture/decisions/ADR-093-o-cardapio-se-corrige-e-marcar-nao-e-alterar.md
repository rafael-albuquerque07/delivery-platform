# ADR-093 — O cardápio se corrige, e marcar o que acabou não é alterar o produto

- **Status:** aceita · **emendada em 28/12/2026**: as quatro correções têm tela (W-M)
- **Data:** 27/12/2026
- **Rodada:** E-12
- **Relacionada:** ADR-090 (o que se cadastra se corrige), ADR-064 (a categoria — emendada por esta), ADR-077 (o
  grupo e a opção — emendada), ADR-011 (as permissões — emendada), ADR-086 (as fatias do marco 3 — emendada),
  ADR-065 (publicar), ADR-066 (a seção do corpo), ADR-056 (o 404), ADR-018 (o item congelado), ADR-052 (a
  versão); H3.1 e H3.2, critérios 3.1f, 3.1g, 3.1h, 3.1i e 3.2d

## Contexto

**A ADR-090 decidiu que o cardápio ganha edição e que marcar ganha permissão própria**, e deixou três coisas para a
rodada do cardápio: a regra do que uma correção pode mudar num produto publicado, o nome da permissão, e o que
acontece com quem já existia.

**O `catalog` criava e não corrigia:** produto, grupo, opção e seção não tinham rota que os alterasse. E marcar o que
acabou exigia `ALTERAR_PRODUTO`, a mesma que dá o preço.

## Decisão

### 1. Quatro `PUT`, cada um na URL do que corrige

| Rota, sob `/catalog` | O que substitui |
|---|---|
| `PUT /produtos/{produtoId}` | seção, nome, descrição, preço e modo de controle |
| `PUT /produtos/{produtoId}/grupos/{grupoId}` | nome, mínimo e máximo |
| `PUT /produtos/{produtoId}/grupos/{grupoId}/opcoes/{opcaoId}` | nome e acréscimo |
| `PUT /categorias/{categoriaId}` | nome |

Todas sob `ALTERAR_PRODUTO`, a seção inclusive: criar seção é `CRIAR_PRODUTO` (ADR-064), e mexer no que já está no
cardápio é alterar. A `ordem` não vem em nenhuma: a tela a deriva na criação, e reordenar é outro ato.

### 2. No produto publicado, a correção recobra as regras da publicação

Ele continua no cardápio, e a correção que a publicação recusaria é recusada sem mudar nada: preço zero (C1),
combinação de graça (C2), máximo além das opções (C4), mínimo impossível (C5). É a regra que a ADR-077 usa na
composição. **Em rascunho e fora do ar, passa**, e a publicação cobra depois.

**A correção não muda pedido.** O pedido congela o nome e o preço (ADR-018); o preço novo vale para a próxima cotação.

### 3. O que a correção não toca

A opção corrigida **continua esgotada, se estava**. Mudar o preço da calabresa não a traz de volta. E o produto que
passa a *não acaba* volta a disponível, porque esse modo não tem outro estado: deixado esgotado, nenhuma marcação o
traria de volta.

### 4. `MARCAR_DISPONIBILIDADE`: marcar, e só

No `catalog`, marcar o produto ou a opção aceita **ela ou a `ALTERAR_PRODUTO`**. Ninguém perde acesso, e o atendente do
`PRD.md` — que *"não deve ter permissão para ver faturamento nem alterar preço"* — marca a calabresa sem alcançar o
preço.

**Quem já existia:** a migration `V11` a dá a todo membro que tem a `ALTERAR_PRODUTO`. Não é poder novo, é parte do que
a pessoa já tem. Sem isso, o dono de uma loja antiga não poderia oferecê-la no convite, porque a A2 só deixa oferecer o
que se tem.

**O convite a oferece**, e o rótulo da `ALTERAR_PRODUTO` passa a dizer que o preço está incluído. No menu, as duas levam
à mesma seção.

**Decisão do Rafael, de 27/12/2026: no convite, marcar uma permissão que mexe no cardápio marca "Ver o cardápio" junto.**
São quatro: `CRIAR_PRODUTO`, `ALTERAR_PRODUTO`, `MARCAR_DISPONIBILIDADE` e `DESATIVAR_PRODUTO`. A lista do cardápio exige
`VER_PRODUTO`, e o atendente convidado só para marcar abriria a seção e leria que não tem permissão. A tela só a marca se
quem convida a tem (A2), quem convida pode desmarcar, e desmarcar a primeira não desmarca a de ver. No servidor nada
muda: são duas permissões, e a rota aceita uma sem a outra.

### 5. O meio a meio vem antes do pedido

**Decisão do Rafael, de 27/12/2026:** a pizza de dois sabores entra na H3.1, com rodada própria, depois desta e **antes da
fatia 4 da ADR-086**. O pedido congela itens e preços, e nasce sabendo representá-la. O modelo de hoje soma acréscimos e
não sabe cobrar a metade mais cara; a regra de preço e o limite de sabores se decidem lá.

## Consequências

**O preço do tamanho deixa de prender os outros:** corrige-se a opção.

**Duas pessoas editando o mesmo produto: vale a última que salvar.** O `@Version` (ADR-052) recusa a gravação
simultânea, e não a tela aberta há dez minutos: o corpo não leva a versão que a pessoa leu. Numa loja de bairro com um
dono editando, é raro. O gatilho abaixo é este.

**O nome errado pode ter saído num pedido**, e continua nele. É o congelamento funcionando.

## Alternativas consideradas

**Só corrigir fora do cardápio**, como o grupo novo exige (ADR-077). Mais simples. **Recusada:** mudar um preço
tiraria a pizza do ar numa sexta à noite.

**`PATCH`, com o campo que mudou.** **Recusada:** a tela tem o formulário inteiro, e `PUT` é a forma das outras rotas.

**Dar `MARCAR_DISPONIBILIDADE` só ao fundador**, como a `V9` fez com a de lançar pedido. **Recusada:** ali era um poder
novo; aqui, o gerente que já marca não teria como oferecer a parte dele.

**Tirar da `ALTERAR_PRODUTO` o poder de marcar.** Permissões que não se sobrepõem. **Recusada:** quem já marcava perderia
acesso no meio do expediente.

## Gatilho escrito

**A primeira correção perdida porque duas pessoas editaram o mesmo produto.** Aí o corpo leva a versão que a tela leu, e a
gravação sobre uma mais nova é recusada.

## Emenda de 28/12/2026, W-M — as quatro correções têm tela

O produto, o grupo e a opção se corrigem no produto aberto (ADR-079, emenda desta data), e a seção, no título dela (ADR-067).
Cada formulário nasce preenchido. **O gatilho desta ADR continua:** o corpo não leva a versão que a tela leu.
