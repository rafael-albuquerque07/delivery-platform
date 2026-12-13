# R-21 — relatório da aplicação

**Aplicada em 12/12/2026, sobre `c33368d` (a R-20).** Pacote:
`APLICAR-r21-v5-as-tres-questoes-da-fatia-4-e-a-exportacao.md`, com o script `razao-r21.mjs` e o
`maos-r21.js` (as duas trocas decididas na aplicação), os três nesta pasta como rodaram.

## As versões que não se guardam

| Versão | Até onde foi | Por que parou |
|---|---|---|
| v3 | §0 e §2 rodados, nada escrito | quatro achados do revisor de pacote: a busca da regra 15 com o nome antigo da proposta (`os-tres-candidatos-da-fatia-4`), que voltaria vazia; a opção A do §2 chamada de *"idempotência por chave natural da ADR-057"*, contra a ADR-057:29 a :36 (comparar, *"e não quando o efeito é acrescentar"*); *"a chamada a mais não cria um modo de falha novo"*, contra o 409 da ADR-049 §5 à loja sem horário e a recusa da ADR-025:259 a :262; e a falha fechada citada do `pedido.md`, quando a fonte é a ADR-034:94. O Rafael mandou parar e pedir versão nova |
| v4 | não chegou à aplicação | a v5 a substituiu antes de ser entregue para aplicar |

## §0

- `main` em `c33368d`; árvore só com `r21/`; data 12/12/2026.
- `r21/` com só `APLICAR-r21-v5-as-tres-questoes-da-fatia-4-e-a-exportacao.md`, a proposta e o script.
- O controle da S-8 (`^17\. ` no `escrever-rodada.md`) → `1`.
- `^| 138 `, `^| 139 `, `^| 140 ` → `1` cada; `^| 141 `, `^| 142 ` → `0`.
- `docs/propostas/`: quatro arquivos — a fiscal, o SaaS, o cardápio por link e o harness.
- `gh run list`: os treze workflows, todos `success`.
- `node scripts/razao.mjs` (o antes): recorte **116**, dos quais 3 em arquivo que o git não conhece
  (os três `frontend/.tsbuild/`); segunda passada **28**; **140** linhas numeradas.

## §2

Cada linha disse o que a P correspondente diz; nenhuma mudou de lugar.

- ADR-057:12 a :20, o Contexto dos consumidores; :29 a :36, a Decisão (*"e não quando o efeito é
  acrescentar"*) e o teste do critério.
- ADR-049 §5 em :95, *"Loja que não abre por horário: 409"*; ADR-025:259, *"Dia operacional =
  expediente"* entre as recusadas; ADR-034:94, *"Em todos os três: falha fechada"*; `conversa.md`:441,
  o V8.
- `idem=1`, com o controle `idempot` achando ADR-002 e ADR-003; `cabecalho=1`, com o controle
  `@PathVariable` achando `CategoriaController` e `CotacaoController`.
- `UUID.randomUUID`: seis agregados no `catalog` e no `identity`, `Produto`, `Categoria` e `Usuario`
  entre eles.
- `MetodoPagamento`: `DINHEIRO`, `CARTAO`, `PIX`; `V1__cria_estabelecimento.sql`:51, `VARCHAR(16)`;
  `merchant-service.json`:988 e :1099.
- `vales=1`, com o controle `maquininha` achando `docs/dominio/pagamento.md`.
- ADR-009:91 e `pedido.md`:304, o `metodoLiquidado`; `liquidacao.md`:141 a :143, LD, LC e LP;
  ADR-025:40, o `order` na numeração; ADR-086:72, *"No marco 3, nenhum pedido termina com sucesso"*;
  `conversa.md`:272, o template.
- `PRD.md`:9, :39, :61 e :62, :206 e :207, :274, :399; `pedido.md`:42 e :128; ADR-025:98; ADR-046:155,
  :218 e :312; ADR-049:48; `pagamento.md`:15 e :16; `liquidacao.md`:433 a :440; `pedido.md`:178 a :186;
  `catalogo.md`:196 a :199.
- `contador`: `conversa.md`:177 e :183; ADR-048:138 e :151; a proposta fiscal em :10, :102, :153,
  :165, :183, :190, :204, :249; a proposta do harness em :32, :77 e :78 — nenhum fala em entregar o
  fechamento ao contador.
- `find backend/services/order-service/src/main -name "*.java"` → um arquivo,
  `OrderServiceApplication.java`.

## A revisão do pacote (v5), e a decisão do Rafael

O revisor achou **duas** frases que a fonte contradiz. **O Rafael escolheu corrigir aqui**, com as
duas trocas do `maos-r21.js`:

1. **O §2, "Fora desta seção".** Dizia que, *"como criar pedido é acrescentar, a ADR-057 não
   dispensa o registro (:29 a :32)"*, sobre a mensagem do webhook do canal. O webhook é HTTP, e a
   própria proposta diz que a ADR-057 é de consumidor de evento, não de rota (:37 e :38). A oração
   saiu; ficou o V8 (`conversa.md`:441) e *"Esta proposta não decide o caminho"*.
2. **O candidato do §4.** Dizia *"uma regra para a loja sem horário — por exemplo, o dia operacional
   do instante, que é o que a ADR-025 dá a todo o resto"*. A ADR-025:32 e :33 e :42 dizem que o
   resto do sistema registra instante e não precisa de fuso; e o exemplo não tinha quem o calculasse:
   o `order` não calcula o dia (ADR-046 §6) e a rota não devolve data à loja sem horário (ADR-049 §5).
   Passou a *"com uma regra para a loja sem horário, que a ADR escreve sabendo o custo: o `order` não
   calcula o dia (ADR-046 §6) e a rota responde 409 a essa loja (ADR-049 §5) — uma das duas cede"*.

São as únicas diferenças entre `r21/proposta/` e `docs/propostas/o-lancamento-os-vales-o-numero-e-a-exportacao.md`,
além da data.

Só relatório, sem mudança:

- *"a M7 do `catalogo.md`"*: o `catalogo.md` aplica a M7 (:76, :392); a definição está no
  `estabelecimento.md`:869. E a opção A não diz se o `id` viaja no corpo ou na URL, que é o que escolhe
  entre a M7 e a ADR-056;
- LD, LC e LP (`liquidacao.md`:141 a :143) são grandezas da apuração da jornada, não do fechamento; e
  o GC (:147), *"metodo ∈ {CARTAO, PIX}"*, também muda com um vale;
- o §6 parafraseia o template como *"fora da janela de 24 horas"*; o `conversa.md`:272 diz que **todo**
  aviso proativo precisa de template, *"mesmo que quase sempre caia dentro da janela"*;
- o código curto do §6 não cita o `PRD.md`:182 (a via do entregador com nome e telefone);
- o §2 mede linhas que nenhuma premissa nomeia (ADR-009:91, `pedido.md`:304, `liquidacao.md`:141 a
  :143, ADR-025:40, ADR-086:72, `conversa.md`:272), e o javadoc da `ExpedienteCorrenteResponse` é
  citado sem ser medido;
- o controle de `idempotency` procura outra palavra em outra árvore;
- a linha 142 diz *"nenhum documento fala em entregar o fechamento ao contador"*, e a busca dela olha
  só `docs/dominio` e o PRD; depois deste commit, a própria proposta fala disso;
- *"o gatilho do fim"*, no singular (a seção tem dois); e *"recebe e compara"* não descreve o uso do
  `order`, que guarda o valor na chave de unicidade.

## §3

- §3.1: a proposta copiada, `<<DATA>>` trocado por 12/12/2026; `grep -c "<<"` → `0`. Depois,
  `node docs/rodadas/R-21/maos-r21.js` → `ok: 2 trocas`.
- §3.2: `node r21/razao-r21.mjs 12/12/2026 c33368d` →
  `ok: linhas 141 e 142; recorte 116 → 117; vindas 61 → 62; segundos +47 → +48; contam 137 → 139; numeradas 140 → 142`.

As linhas 141 e 142, como ficaram (em `docs/dividas.md`:264 e :265):

- **141** — *Onde:* a proposta, seção "Gatilho escrito"; *o gatilho:* a primeira rodada que desenhar a
  fatia 4 da ADR-086; *o que se procurou:* o `order` tem só a classe de aplicação, com o `find`, medido
  em 12/12/2026: um arquivo; *o que o fecha:* as três decisões na ADR da fatia 4, ou a recusa escrita
  de cada uma.
- **142** — *Onde:* a mesma seção; *o gatilho:* a primeira rodada que desenhar o formato do extrato da
  H7.2 ou o fechamento de caixa da loja, o que vier antes; *o que se procurou:* o formato e o
  fechamento da loja no que o `liquidacao.md` não decide, e o `contador`, medidos em 12/12/2026; *o
  que o fecha:* a exportação ao contador decidida nessa rodada, ou recusada por escrito.

O cabeçalho: a linha 3 ganhou *"e na R-21, sobre `c33368d` mais a proposta do lançamento, dos vales,
do número e da exportação"*; a frase da conta passou a *"A conta, em 12/12/2026, na R-21:"*; a célula
dos segundos gatilhos ganhou *"e, na R-21, a proposta do lançamento, dos vales, do número e da
exportação — linha 142"*.

A regra 15: `grep -rn "o-lancamento-os-vales-o-numero-e-a-exportacao" docs --exclude-dir=rodadas` acha
**só** `docs/dividas.md:264` e `:265`.

As formas da segunda passada no texto novo: nenhuma.

## §4 · O razão

| | antes | depois | diferença |
|---|---|---|---|
| o recorte estreito devolve | 116 | **117** | +1 |
| linhas vindas do recorte | 61 | **62** | +1 |
| segundos gatilhos dentro de uma seção | +47 | **+48** | +1 |
| linhas que contam | 137 | **139** | +2 |
| linhas numeradas | 140 | **142** | +2 |
| a segunda passada | 28 | **28** | 0 |

Antes do `git add`, a linha *"dessas, em arquivo que o git não conhece"* deu 4, com a proposta.
