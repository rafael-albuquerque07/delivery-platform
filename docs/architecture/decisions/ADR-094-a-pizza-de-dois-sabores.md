# ADR-094 — A pizza de dois sabores: a seção liga, a loja escolhe a conta, e a média é o padrão

- **Status:** aceita · **emendada em 27/12/2026**: a escolha da pizza inteira custa o maior preço (E-14) · **emendada em 28/12/2026**: a configuração tem tela (W-M) · **emendada em 28/12/2026**: o critério se divide entre os marcos 2 e 3 (R-24)
- **Data:** 27/12/2026
- **Rodada:** E-13
- **Relacionada:** ADR-018 (o item congelado — emendada por esta), ADR-088 (a cotação — emendada), ADR-086 (as fatias do
  marco 3 — emendada), ADR-093 (Decisão 5: o meio a meio vem antes do pedido), ADR-009 (o arredondamento), ADR-056 (o
  404), ADR-052 (a versão); H3.1, critério 3.1i

## Contexto

**A ADR-093 pôs o meio a meio antes do pedido** e deixou para esta rodada a regra de preço, o limite de sabores, o
adicional de uma metade e onde se liga. O modelo tinha um produto por item, e somava acréscimos.

**A conta da pizza de dois sabores é assunto de Procon.** Pesquisa de 27/12/2026, na internet, e **não é parecer
jurídico**:

- não se achou lei específica;
- o **Procon-AM**, em 12/07/2024, orientou cobrar a média, proporcional, e chamou de prática abusiva cobrar pelo sabor
  mais caro, citando o art. 39, V e X, do Código de Defesa do Consumidor
  ([notícia](https://redeondadigital.com.br/amazonas/procon-am-alerta-para-regras-de-cobranca-da-pizza-de-dois-sabores));
- o **Procon de Uberaba**, em 17/03/2023, no mesmo sentido
  ([notícia](https://www.correiobraziliense.com.br/brasil/2023/03/5080999-cobranca-maior-em-pizza-de-dois-sabores-e-proibida-em-cidade-mineira.html));
- o **Idec** entende que o preço é livre e que quem compra tem de saber a regra antes, e registra que alguns Procons
  querem a média
  ([orientação](https://idec.org.br/consultas/dicas-e-direitos/cuidado-com-as-cobrancas-indevidas-e-pegadinhas-em-restaurantes)).

## Decisão

As de 1 a 6 e a 8 são **do Rafael, de 27/12/2026**; a 7 é da rodada. Duas respostas dele, **de 28/12/2026**, completam a 6
e a 7: o desconto da escolha única, e a recusa do tamanho que falta em um dos sabores.

### 1. A loja escolhe a conta, e a que nasce é a média

`MEDIA` ou `MAIS_CARA`. Ligar sem dizer a regra é ligar com a média. **A tela em que o lojista troca para a mais cara
avisa o que os Procons dizem, e a regra aparece para quem compra**, antes de fechar o pedido.

### 2. Dois sabores, e a forma pronta para mais

O corpo da cotação e a resposta levam **uma lista** de outros sabores. O limite é uma constante no domínio, e o lojista
só liga e desliga.

### 3. O adicional de uma metade custa o preço cheio, uma vez

O bacon só na calabresa custa o bacon, e a resposta diz em que sabor ele está: é o que a comanda imprime. A borda é
escolhida uma vez e cobrada uma vez.

### 4. Liga-se na seção, com exceções no produto

| Rota, sob `/catalog` | Corpo |
|---|---|
| `PUT /categorias/{categoriaId}/meio-a-meio` | `aceita`, e `regra` se não for a média |
| `PUT /produtos/{produtoId}/meio-a-meio` | `aceita` |
| `GET /categorias/{categoriaId}/meio-a-meio` | — |

As duas escritas sob `ALTERAR_PRODUTO`; a leitura, sob `VER_PRODUTO` (Decisão 8). Todas as pizzas da seção combinam entre
si, menos as que o lojista tirar. **Seções diferentes não combinam**, nem que as duas aceitem.

### 5. O que é da pizza inteira sai do máximo do grupo, e o par se faz pelo nome

**Grupo de escolha única vale para a pizza inteira**: o tamanho, a borda. A escolha é a mesma nos dois sabores; no
opcional, basta dizê-la em um. **Grupo de várias escolhas vale por metade.** Nenhum campo novo no grupo.

Cada produto tem os seus grupos e os seus ids, e por isso o par se faz **pelo nome**, sem diferença de acento, de caixa e
de espaço. Os dois precisam ter os mesmos grupos obrigatórios de escolha única: sem "Tamanho" em um deles, não há como
saber que os dois são da Grande. E a opção escolhida precisa existir nos dois: Grande com G não se casam (Decisão 7).

### 6. A conta, em quatro passos

1. o preço de cada sabor é a base **com as escolhas obrigatórias** — a Calabresa Grande inteira;
2. a regra da seção faz deles um preço: a média, arredondada como a ADR-009 manda, ou o maior;
3. cada adicional soma inteiro, uma vez. O mesmo adicional nos dois sabores é um só, e vale o maior preço dos dois. Dito em
   um só, vale o preço daquele sabor — a borda também;
4. o acréscimo **negativo** de um adicional vale pela parte do sabor: tirar o queijo de meia pizza desconta meio queijo.
   **No grupo opcional de escolha única, o desconto vale inteiro** (Rafael, 28/12/2026), dito em um sabor ou nos dois:
   "sem borda" é da pizza, e a mesma pizza não tem dois preços conforme onde se marcou. Cada sabor desconta a parte do
   valor dele, e o que não tem a opção não desconta nada.

| Calabresa Grande 55, Camarão Grande 85 | Média | Mais cara |
|---|---|---|
| sem nada | 70 | 85 |
| bacon de 6 só na calabresa | 76 | 91 |
| "sem queijo" de −4 só na calabresa | 68 | 83 |
| "sem borda" de −6 nas duas pizzas, dito em uma ou nas duas | 64 | 79 |

**O preço é sempre maior que zero.** A C2 garante cada sabor sozinho, com os descontos dele, e nenhum sabor
desconta mais do que a parte dele.

### 7. As recusas

| Situação | Resposta |
|---|---|
| mais de dois sabores, ou o mesmo duas vezes | 400, antes de ler qualquer produto |
| bordas diferentes, ou tamanhos diferentes que os dois sabores têm | 400, com o nome do grupo |
| seção que não aceita, seções diferentes, sabor tirado da mistura, ou tamanho escolhido que um dos dois não tem | 409, com o nome dos dois |
| um sabor esgotado ou fora do ar, ou uma opção de um deles | 409, na lista `indisponiveis`, no item, com o produto do sabor que caiu |

**O tamanho que falta em um dos dois é 409, e não 400** (Rafael, 28/12/2026): com a Calabresa em "Grande" e o Frango só em
"G", não há escolha igual a fazer. Vale para todo grupo obrigatório de escolha única.

O penúltimo é 409 porque depende do que o lojista configurou, e pode ter mudado desde que a tela abriu. Ele **espera o
fim da lista**: um defeito de quem chama, em outro item, vence, como na ADR-088. E a lista do que esgotou sai antes dele. **No
mesmo item, a escolha diferente é a última conferência:** só se chega a ela com os dois sabores à venda e numa seção que os
aceita juntos.

### 8. O servidor diz ao lojista quais pizzas combinam

`GET /categorias/{categoriaId}/meio-a-meio` separa os sabores do cardápio em conjuntos: os de um conjunto têm os mesmos
grupos obrigatórios de escolha única, com as mesmas opções, pelo nome. **Um conjunto só é a seção em ordem.** Dois dizem
que "Grande" e "G" não se casam, ou que uma pizza tem um tamanho que a outra não tem — e nesse caso elas ainda combinam no
tamanho que as duas têm. Responde também com o meio a meio desligado, para o lojista olhar antes de ligar. O rascunho, o que
está fora do ar e o que foi tirado da mistura não entram.

**É do servidor porque a regra é dele:** a tela que a recalculasse seria a segunda cópia dela.

## Consequências

**O item comum não muda.** Os campos novos são opcionais no pedido da cotação, e a resposta traz a lista vazia e a regra
nula.

**O pedido da fatia 4 congela os dois sabores e a regra** — a lista `outrosSabores`, com nome, preço e opções de cada um,
e a `regraDoMeioAMeio`. Sem a regra, não se explica depois por que aquela pizza custou 70.

**As telas vêm em outra rodada**, e devem três coisas: o aviso da Decisão 1; a regra para quem compra; e mostrar ao lojista
**quais pizzas da seção não combinam**, com a leitura da Decisão 8.

**Documento antigo vale sem migração:** seção sem o campo não aceita, e produto sem o campo não é exceção.

**Um Procon pode autuar a loja que cobra pela mais cara.** O risco é de quem escolhe a regra, e o papel do sistema é não a
escolher por ele e avisar.

## Alternativas consideradas

**Só a média.** Mais segura e mais simples. **Recusada pelo Rafael:** a loja decide o preço dela, e parte das pizzarias
cobra pela mais cara.

**Um produto "meio a meio", com os sabores como opções.** Cabe no modelo antigo. **Recusada:** o lojista recadastraria cada
sabor como opção, com outro preço e outra disponibilidade, e a calabresa esgotada continuaria à venda na metade.

**Dois itens de meia pizza no pedido.** **Recusada:** a cozinha faria duas, e a borda não teria dono.

**Marcar no grupo se ele é da pizza ou da metade.** Mais explícito. **Recusada por ora:** é mais uma pergunta em cada
cadastro, e o máximo de escolhas já responde nos casos conhecidos.

**O adicional pela metade do preço.** **Recusada pelo Rafael:** o preço cheio é o que ele quer cobrar, e a tela o mostra
antes de fechar.

## Gatilho escrito

**A primeira loja que vende pizza de três sabores ou mais.** Aí o limite passa a ser da seção, e deixa de ser a constante
do domínio.

**A primeira loja em que duas pizzas do mesmo tamanho não combinam porque o tamanho tem dois nomes.** Aí o tamanho passa a
ser da seção, e os produtos apontam para ele.

## Emenda de 27/12/2026, E-14 — a escolha da pizza inteira custa o maior preço

**Decisão do Rafael, de 28/12/2026: a escolha da pizza inteira cobra sempre o maior preço.** Vale para o grupo opcional de escolha
única, como a borda. Com o Catupiry a 8 na Calabresa e a 10 no Camarão, a borda custa 10, dita na Calabresa, no Camarão ou nas
duas. Se só um dos sabores tem a opção, vale o preço dele.

**Muda o passo 3 da Decisão 6**, que dizia que a borda dita em um só sabor custava o preço daquele sabor. O adicional de uma
metade — o grupo de várias escolhas, como o bacon — continua com o preço do sabor em que foi dito.

| Calabresa Grande 55, Camarão Grande 85 | Média | Mais cara |
|---|---|---|
| borda de 8 na Calabresa e de 10 no Camarão, dita em uma ou nas duas | 80 | 95 |

**O desconto não muda** (passo 4): cada sabor que tem a opção desconta a parte do valor dele. Se a mesma opção soma em um sabor
e desconta no outro, valem as duas contas: soma inteiro o preço de um, e desconta a parte do outro (escolha da rodada).

**Conta o preço, e não a disponibilidade** (confirmado pelo Rafael, 28/12/2026): se a borda acabou só no Camarão e o pedido a diz na Calabresa, ela
é vendida, e pelo mesmo valor.

## Emenda de 28/12/2026, W-M — a configuração tem tela

**O lojista liga o meio a meio no título da seção**, escolhe a conta, e tira ou devolve cada sabor. A tela mostra o aviso dos
Procons quando ele escolhe a mais cara, antes de salvar (Decisão 1), e quais sabores combinam, como o servidor os separou
(Decisão 8). **Continua faltando mostrar a regra a quem compra:** é da tela de lançar o pedido e do 7a.

## Emenda de 28/12/2026, R-24 — o critério se divide entre os marcos 2 e 3

**Decisão do Rafael, de 28/12/2026.** O critério do meio a meio, no PRD, pedia duas coisas de marcos diferentes: configurar, que é
do cardápio, e montar a pizza numa tela, que é a de lançar o pedido (ADR-086, fatia 6). O marco 2 não fecharia antes do 3, e o
Rafael decidiu em 13/12/2026 que o 3 espera o 1 e o 2 fecharem — decisão que não estava em `docs/`, e fica escrita aqui.

- **3.1i, no marco 2:** o lojista liga na seção, escolhe a regra de preço, tira um sabor da mistura e vê quais combinam;
- **3.1j, a partir do marco 3:** montar a pizza de dois sabores num item só, com a regra à vista de quem compra.

**Nenhuma das oito decisões muda.**
