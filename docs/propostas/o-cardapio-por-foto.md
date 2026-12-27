# Proposta — o cardápio por foto: o lojista manda a foto, confere, e o sistema cria

- **Status:** **proposta. Não é ADR, não está no índice, não vale como decisão.**
- **Data:** 24/12/2026 · **entrou no repositório na R-22**, em 27/12/2026
- **Nasce de:** uma pergunta do Rafael, de 24/12/2026 — *onde, neste projeto, a tarefa é aberta a ponto de
  uma orquestração de agentes fazer sentido* —, conferida contra o repositório em `6d63e3c`
- **Só pode virar ADR depois de:** o gatilho do fim disparar; esta proposta não decide nada antes

---

## 1. O problema, e o que o repositório já diz

A persona já abandonou dois sistemas porque *"dava mais trabalho que o caderno"* (`PRD.md`:62). Digitar o
cardápio inteiro no celular é o primeiro trabalho que o produto pede a ela.

| O que | Onde |
|---|---|
| Se o comerciante não fechar o primeiro dia sozinho, *"o produto falhou"* | `PRD.md` §4.1, princípio 5 |
| O produto nasce `RASCUNHO`, e só vai ao cardápio quando alguém o publica | `catalogo.md` §2; ADR-065 |
| Publicar cobra preço, grupos, mínimos e máximos | `catalogo.md` §2 e §9 (C1, C2, C4, C5) |
| O tamanho é um grupo obrigatório, e o preço dele é um **acréscimo** sobre o `precoBase` | H3.1; `catalogo.md` §1 |
| Produto, grupo e opção se criam **um a um**, cada um na sua rota | ADR-065; ADR-077 |
| **Produto criado não se corrige**, e a rodada do cardápio muda isso | ADR-090 |
| *"A interpretação nunca produz valor monetário"* | `conversa.md`, V1 |

**Por que é tarefa aberta:** cada loja escreve de um jeito. Preço por tamanho em colunas, *"a partir de"*,
borda recheada numa nota de rodapé, promoção no meio da lista. Não há passo escrito que sirva para todas.

**Um caso, de 24/12/2026:** o assistente da Meta leu o cardápio que uma pizzaria postou no Instagram. Devolveu
três seções, com os sabores de cada uma. **Os preços vieram em faixa**, sem dizer o que os faz
variar. É a parte que não pode ficar por conta do modelo. *Ninguém comparou a leitura com a foto.*

## 2. A forma proposta

1. **O lojista manda a foto do cardápio dele**, pelo painel. Uma ou várias.
2. **Um agente lê** e devolve seções, produtos, grupos, opções e preços, cada um com o pedaço da foto de onde saiu.
3. **O sistema confere o que é regra**, sem modelo: preço maior que zero, mínimo e máximo do grupo. E avisa nome repetido.
4. **Um segundo agente confere a leitura contra a foto**, sem ver o raciocínio do primeiro, e marca o que diverge.
5. **O lojista vê uma lista para conferir**, com as dúvidas no topo e cada preço ao lado do recorte da foto.
6. **Só depois do toque dele o sistema cria**, como `RASCUNHO`. Publicar continua sendo outro toque.

**O segundo agente se paga por conferir, e não por conversar.** É o papel que o `revisor-de-pacote` tem no
método. Se a medida mostrar que ele não acha nada que o passo 3 e o lojista não achem, ele sai.

**A V1 continua de pé.** Ela protege o cliente de pagar um número que um modelo inventou. Aqui o modelo
**transcreve** o preço que o lojista escreveu, e o preço só existe no sistema depois que o lojista o confirma.
A ADR escreve essa diferença, ou recusa a proposta.

## 3. O que precisa existir antes — medido em `6d63e3c`

- **Corrigir um produto — decidido na ADR-090, para a rodada do cardápio.** Hoje, o `catalog` tem rota para criar, ler, publicar, tirar do ar e marcar o que acabou.
  **Nenhuma rota muda o nome, a seção ou o preço, e o `Produto` não tem método para isso.** Um preço lido errado, *38* virando *83*, só se resolve tirando o
  produto do ar e criando outro, e o errado fica no painel. É
  por isso que a conferência vem **antes** de criar, e não no rascunho; com a edição pronta, ela continua antes,
  porque conferir uma lista custa menos do que abrir quarenta produtos.
- **Criar em lote.** Quarenta pizzas com um grupo *Tamanho* de três opções são 200 chamadas: por produto,
  uma dele, uma do grupo e três das opções. Se a rede cair no meio, repetir cria produto dobrado. O lote
  pede uma chave que o torne seguro de repetir.
- **O meio a meio.** Nenhum documento o cita. O modelo soma acréscimos, e muita pizzaria cobra a metade mais
  cara. **O sistema não tem como escrever isso**, e a leitura tem de dizer *"não sei representar"* em vez de
  aproximar.

## 4. O que a ADR tem de resolver — nenhum decidido

- **O que sai para o provedor, e o que fica.** A foto pode trazer telefone, rosto ou o balcão da loja.
  **Candidato:** a foto é descartada depois da confirmação, e o provedor entra como operador, com contrato,
  como a ADR-013 pede para a conversa.
- **O tamanho virando acréscimo.** *"P 30, M 38, G 45"* vira `precoBase` 30 e acréscimos 0, 8 e 15. A conta é
  do sistema, e a tela mostra ao lojista os três preços finais que ele escreveu.
- **De onde vem o cardápio.** **Candidato:** só foto que o lojista manda. Ler o Instagram da loja fica fora:
  é página de terceiro, com termos próprios, e nada prova que quem pede é o dono.
- **Quem pode.** Criar pede `CRIAR_PRODUTO`, e montar os grupos pede `ALTERAR_PRODUTO` (ADR-065; ADR-077).
- **Como se sabe que ele lê bem.** Um conjunto de cardápios de prova, com a resposta certa escrita à mão, e o
  erro de preço contado à parte dos outros. É a mesma lacuna da §3.2 de `o-harness-do-assistente.md`.
- **Quanto custa.** É uma leitura por loja, na chegada, e não por pedido. O teto se decide com a medida.

## 5. Alternativas consideradas

**Um agente só, e o lojista confere.** **É a primeira a experimentar.** O segundo agente entra se ela deixar
passar preço errado.

**Uma planilha para importar.** Não proposta: a persona *"não usa computador"*.

**Nós digitarmos o cardápio dos primeiros lojistas.** **É o que se faz até o gatilho disparar.** Mostra
como cada loja escreve o cardápio, e a medida do tempo diz se a foto vale a pena.

**O modelo criar direto, e o lojista corrigir no rascunho.** Não proposta: a §3 diz por quê.

## 6. As consequências ruins

- O produto passa a depender de um provedor de modelo fora do canal, com contrato e custo próprios.
- Uma lista longa convida a confirmar sem ler. O preço ao lado do recorte ajuda, e não resolve.

## Gatilho escrito

**O primeiro lojista que desistir de digitar o cardápio, ou que pedir para mandar por foto.** Aí a §3 é
reconferida contra o repositório daquele dia, e esta proposta vira ADR, ou é recusada.
