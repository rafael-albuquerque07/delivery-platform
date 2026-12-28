// E-13, à mão — roda da raiz, UMA vez, antes do primeiro passo: node e13/maos-e13.js
// Põe no pacote as três respostas do Rafael, de 28/12/2026, e as correções de texto do revisor-de-pacote.
// Cada troca casa uma vez só, e nada é escrito antes de todas casarem.
const fs = require('fs');
const saida = {};
const ler = (p) => (saida[p] ??= fs.readFileSync(p, 'utf8'));
const troca = (p, a, b) => {
  const n = ler(p).split(a).length - 1;
  if (n !== 1) throw new Error(`${p}: casou ${n} — ${a.slice(0, 80)}`);
  saida[p] = saida[p].replace(a, () => b);
};
const C = 'backend/services/catalog-service/src/';
const P = 'java/com/deliveryplatform/catalog/';
const N = 'e13/novos/' + C;
const MM = N + 'main/' + P + 'domain/model/MeioAMeio.java';
const UT = N + 'test/' + P + 'unit/MeioAMeioTest.java';
const IT = N + 'test/' + P + 'integration/MeioAMeioIT.java';
const CTL = N + 'main/' + P + 'api/controller/MeioAMeioController.java';
const J = JSON.parse(fs.readFileSync('e13/codigo.json', 'utf8'));
const mais = (arquivo, de, para) => {
  const n = fs.readFileSync(arquivo, 'utf8').split(de).length - 1;
  if (n !== 1) throw new Error(`${arquivo}: casou ${n} — ${de.slice(0, 80)}`);
  J.trocas.codigo.push({ arquivo, de, para });
};

// ── 1 e 2 · o domínio ─────────────────────────────────────────────────────────────────────────────
troca(MM, ` *       meio queijo.</li>
 * </ol>
`, ` *       meio queijo. <b>O da escolha única vale inteiro</b>, dito num sabor ou nos dois: "sem borda" é da
 *       pizza, e cada sabor que tem a opção desconta a parte dele.</li>
 * </ol>
`);
troca(MM, ` * <p><b>O preço é sempre maior que zero</b>, e é o quarto item que garante: a C2 vale para cada sabor sozinho,
 * e nenhuma metade desconta mais do que a parte dela.
`, ` * <p><b>O preço é sempre maior que zero</b>, e é o quarto item que garante: a C2 vale para cada sabor sozinho,
 * com os descontos <b>dele</b>, e nenhum sabor desconta mais do que a parte dele.
`);
troca(MM, `            descontos.add(desconto);
`, `            descontos.add(desconto.mais(descontoDitoNoOutro(sabores, cotados, i)));
`);
troca(MM, `    /**
     * No grupo de escolha única que os dois têm, a escolha é a mesma: Grande com Grande, uma borda só. No
     * opcional, escolher num sabor e não no outro vale — é a borda da pizza, dita uma vez.
     */
`, `    /**
     * O que este sabor desconta pela escolha da pizza inteira que só o outro disse: a opção de mesmo nome
     * <b>dele</b>, com o valor dele. Sem isto, a mesma pizza teria dois preços, conforme onde se marcou. O sabor
     * que não tem a opção não desconta nada, e é o que mantém o preço maior que zero.
     */
    private static Money descontoDitoNoOutro(List<Produto> sabores, List<LinhaCotada> cotados, int este) {
        Set<String> ditos = cotados.get(este).opcoes().stream()
                .map(opcao -> chave(opcao.nomeDoGrupo())).collect(Collectors.toCollection(HashSet::new));
        Money desconto = Money.ZERO;
        for (int i = 0; i < sabores.size(); i++) {
            for (OpcaoCotada opcao : cotados.get(i).opcoes()) {
                GrupoDeOpcoes grupo = grupoDe(sabores.get(i), opcao);
                if (i == este || grupo.obrigatorio() || !daPizzaInteira(grupo)
                        || !ditos.add(chave(opcao.nomeDoGrupo()))) {
                    continue;
                }
                desconto = desconto.mais(opcaoDaPizza(sabores.get(este), opcao.nomeDoGrupo(), opcao.nomeDaOpcao())
                        .map(Opcao::acrescimo).filter(Money::ehNegativo).orElse(Money.ZERO));
            }
        }
        return desconto;
    }

    /** A opção deste sabor com este nome, num grupo de escolha única com este nome. */
    private static Optional<Opcao> opcaoDaPizza(Produto sabor, String grupo, String opcao) {
        return sabor.getGruposDeOpcoes().stream()
                .filter(MeioAMeio::daPizzaInteira)
                .filter(g -> chave(g.nome()).equals(chave(grupo)))
                .flatMap(g -> g.opcoes().stream())
                .filter(o -> chave(o.nome()).equals(chave(opcao)))
                .findFirst();
    }

    /**
     * No grupo de escolha única que os dois têm, a escolha é a mesma: Grande com Grande, uma borda só. No
     * opcional, escolher num sabor e não no outro vale — é a borda da pizza, dita uma vez.
     *
     * <p>Escolhas diferentes são erro de quem chama (400). <b>Menos num caso:</b> no grupo obrigatório, se um dos
     * sabores não tem a opção escolhida no outro, não havia escolha certa a fazer — eles não se combinam nesse
     * tamanho, e é recusa de estado (409).
     */
`);
troca(MM, `        Map<String, String> escolhaDaPizza = new HashMap<>();
        for (int i = 0; i < sabores.size(); i++) {
            for (OpcaoCotada opcao : cotados.get(i).opcoes()) {
                if (!daPizzaInteira(grupoDe(sabores.get(i), opcao))) {
                    continue;
                }
                String antes = escolhaDaPizza.putIfAbsent(
                        chave(opcao.nomeDoGrupo()), chave(opcao.nomeDaOpcao()));
                if (antes != null && !antes.equals(chave(opcao.nomeDaOpcao()))) {
                    throw`, `        Map<String, OpcaoCotada> escolhaDaPizza = new HashMap<>();
        for (int i = 0; i < sabores.size(); i++) {
            for (OpcaoCotada opcao : cotados.get(i).opcoes()) {
                GrupoDeOpcoes grupo = grupoDe(sabores.get(i), opcao);
                if (!daPizzaInteira(grupo)) {
                    continue;
                }
                OpcaoCotada antes = escolhaDaPizza.putIfAbsent(chave(opcao.nomeDoGrupo()), opcao);
                if (antes != null && !chave(antes.nomeDaOpcao()).equals(chave(opcao.nomeDaOpcao()))) {
                    if (grupo.obrigatorio() && !(todosTem(sabores, antes) && todosTem(sabores, opcao))) {
                        throw naoCombinam(sabores);
                    }
                    throw`);
troca(MM, `    private static boolean daPizzaInteira(GrupoDeOpcoes grupo) {
`, `    private static boolean todosTem(List<Produto> sabores, OpcaoCotada opcao) {
        return sabores.stream()
                .allMatch(sabor -> opcaoDaPizza(sabor, opcao.nomeDoGrupo(), opcao.nomeDaOpcao()).isPresent());
    }

    private static RegraDoCatalogoViolada naoCombinam(List<Produto> sabores) {
        return new RegraDoCatalogoViolada(Motivo.MEIO_A_MEIO_NAO_COMBINAM,
                "meio a meio: os sabores não combinam",
                sabores.stream().map(Produto::getNome).toArray(String[]::new));
    }

    private static boolean daPizzaInteira(GrupoDeOpcoes grupo) {
`);
troca(MM, `                throw new RegraDoCatalogoViolada(Motivo.MEIO_A_MEIO_NAO_COMBINAM,
                        "meio a meio: os sabores não combinam",
                        sabores.stream().map(Produto::getNome).toArray(String[]::new));
            }
        }
        return secao`, `                throw naoCombinam(sabores);
            }
        }
        return secao`);
troca(MM, 'import java.util.HashMap;\n', 'import java.util.HashMap;\nimport java.util.HashSet;\n');

// ── os testes de unidade: de 12 para 14 ───────────────────────────────────────────────────────────
troca(UT, `    // ── o que combina ───────────────────────────────────────────────────────
`, `    @Test
    @DisplayName("o desconto da escolha única é da pizza inteira: dito num sabor, no outro ou nos dois, o preço é o mesmo")
    void desconto_da_pizza_inteira() {
        calabresa.acrescentarGrupo(GrupoDeOpcoes.novo("Acabamento", 0, 1, 3, List.of(
                Opcao.nova("Sem borda", Precos.reais("-6.00"), 0))));
        LinhaCotada soNaCalabresa = cotar(calabresa, 1, "Grande", "Sem borda");
        assertThat(juntar(RegraDoMeioAMeio.MEDIA, soNaCalabresa, cotar(camarao, 1, "Grande")).precoUnitario())
                .as("o camarão não tem a opção, e não desconta nada").isEqualTo(Precos.reais("67.00"));

        camarao.acrescentarGrupo(GrupoDeOpcoes.novo("acabamento", 0, 1, 3, List.of(
                Opcao.nova("SEM BORDA", Precos.reais("-8.00"), 0))));
        LinhaCotada soNoCamarao = cotar(camarao, 1, "Grande", "Sem borda");
        assertThat(juntar(RegraDoMeioAMeio.MEDIA, soNaCalabresa, cotar(camarao, 1, "Grande")).precoUnitario())
                .as("cada um com o valor dele: 70 menos a média de 6 e 8").isEqualTo(Precos.reais("63.00"));
        assertThat(juntar(RegraDoMeioAMeio.MEDIA, cotar(calabresa, 1, "Grande"), soNoCamarao).precoUnitario())
                .isEqualTo(Precos.reais("63.00"));
        assertThat(juntar(RegraDoMeioAMeio.MEDIA, soNaCalabresa, soNoCamarao).precoUnitario())
                .isEqualTo(Precos.reais("63.00"));
    }

    // ── o que combina ───────────────────────────────────────────────────────
`);
troca(UT, `    @Test
    @DisplayName("a seção liga com a média quando ninguém diz a regra, e religar começa da média de novo")
`, `    @Test
    @DisplayName("o tamanho que um dos dois não tem é 409 com o nome dos dois; no que os dois têm, a pizza sai")
    void tamanho_que_falta_em_um() {
        Produto frango = pizza(pizzas.getId(), "Frango", "42.00", "15.00", "6.00", "Tamanho", "G");
        List<Produto> dois = List.of(calabresa, frango);
        String frase = "«Calabresa» e «Frango» não se combinam em meio a meio nesta loja";

        recusa(Motivo.MEIO_A_MEIO_NAO_COMBINAM, 409, frase, () -> MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, dois,
                List.of(cotar(calabresa, 1, "Grande"), cotar(frango, 1, "G"))));
        recusa(Motivo.MEIO_A_MEIO_NAO_COMBINAM, 409, frase, () -> MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, dois,
                List.of(cotar(calabresa, 1, "Grande"), cotar(frango, 1, "Média"))));
        assertThat(MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, dois,
                List.of(cotar(calabresa, 1, "Média"), cotar(frango, 1, "Média"))).precoUnitario())
                .isEqualTo(Precos.reais("41.00"));
    }

    @Test
    @DisplayName("a seção liga com a média quando ninguém diz a regra, e religar começa da média de novo")
`);

// ── 3 · os dois de outra loja: de 8 para 10 ───────────────────────────────────────────────────────
troca(IT, `    // ── apoio ───────────────────────────────────────────────────────────────

    private Produto pizza(String nome, String base, String grande) {
        Produto p = Produto.rascunho(loja, `, `    @Test
    @DisplayName("9 · a seção e a pizza de outra loja respondem 404 igual às inexistentes, nas três rotas, e nada muda")
    void de_outra_loja_nas_rotas() {
        UUID vizinha = UUID.randomUUID();
        Categoria secaoAlheia = categorias.salvar(Categoria.nova(vizinha, "Da vizinha", 0));
        Produto pizzaAlheia = pizza(vizinha, "Portuguesa", "50.00", "20.00");
        String semSecao = "esta seção não existe mais no cardápio; recarregue a página";

        for (UUID secao : List.of(secaoAlheia.getId(), UUID.randomUUID())) {
            assertThat(recusa(put("/categorias/" + secao + "/meio-a-meio", "{\\"aceita\\":true}"), 404))
                    .isEqualTo(semSecao);
            assertThat(recusa(lerCombinam(secao), 404)).isEqualTo(semSecao);
        }
        for (UUID produto : List.of(pizzaAlheia.getId(), UUID.randomUUID())) {
            assertThat(recusa(put("/produtos/" + produto + "/meio-a-meio", "{\\"aceita\\":false}"), 404))
                    .isEqualTo("produto não encontrado nesta loja");
        }
        assertThat(noBanco("categorias", "Da vizinha").get("meioAMeio")).isNull();
        assertThat(noBanco("produtos", "Portuguesa").get("foraDoMeioAMeio")).isNotEqualTo(true);
    }

    @Test
    @DisplayName("10 · o segundo sabor de outra loja, à venda lá, entra na lista do 409 igual ao inexistente")
    @SuppressWarnings("unchecked")
    void segundo_sabor_de_outra_loja() {
        liga();
        Produto pizzaAlheia = pizza(UUID.randomUUID(), "Portuguesa", "50.00", "20.00");

        for (UUID outro : List.of(pizzaAlheia.getId(), UUID.randomUUID())) {
            Map<String, Object> corpo = cotar(corpo(calabresa.getId(), opcao(calabresa, "Grande"),
                    outro, opcao(pizzaAlheia, "Grande"), 1))
                    .expectStatus().isEqualTo(409)
                    .expectBody(Map.class).returnResult().getResponseBody();
            assertThat(corpo).containsEntry("detail", "há itens que não estão à venda agora; confira a lista");
            List<Map<String, Object>> lista = (List<Map<String, Object>>) corpo.get("indisponiveis");
            assertThat(lista).hasSize(1);
            assertThat(lista.get(0)).containsEntry("item", 0).containsEntry("produtoId", outro.toString())
                    .containsEntry("opcaoId", null);
        }
    }

    // ── apoio ───────────────────────────────────────────────────────────────

    private Document noBanco(String colecao, String nome) {
        return mongo.getCollection(colecao).find(new Document("nome", nome)).first();
    }

    private Produto pizza(String nome, String base, String grande) {
        return pizza(loja, nome, base, grande);
    }

    private Produto pizza(UUID daLoja, String nome, String base, String grande) {
        Produto p = Produto.rascunho(daLoja, `);
troca(IT, `        List<Map<String, Object>> corpo = cliente().get()
                .uri("/api/v1/merchants/" + loja + "/catalog/categorias/" + pizzas.getId() + "/meio-a-meio")
                .header("Authorization", "Bearer " + token).exchange()
`, `        List<Map<String, Object>> corpo = lerCombinam(pizzas.getId())
`);
troca(IT, `    private RestTestClient.ResponseSpec put(String caminho`, `    private RestTestClient.ResponseSpec lerCombinam(UUID secao) {
        return cliente().get()
                .uri("/api/v1/merchants/" + loja + "/catalog/categorias/" + secao + "/meio-a-meio")
                .header("Authorization", "Bearer " + token).exchange();
    }

    private RestTestClient.ResponseSpec put(String caminho`);

// ── os textos do código (B5, B6 e B7 do revisor) ──────────────────────────────────────────────────
mais(C + 'main/' + P + 'domain/model/Categoria.java', `já a lista como raiz, com quatro campos e nada
 * mais. Ela nasceu`, `já a lista como raiz. Ela nasceu`);
mais(C + 'main/' + P + 'domain/model/Categoria.java', `tem rota desde a E-12 (ADR-093).
`, `tem rota desde a E-12 (ADR-093),
 * e o meio a meio, desde a E-13 (ADR-094).
`);
mais(C + 'main/' + P + 'infrastructure/persistence/mapper/CategoriaMapper.java', `que o produto tem: a categoria só é
 * lida pela listagem, e um documento corrompido aqui`, `que o produto tem: um documento
 * corrompido aqui`);
const R400 = '"Corpo malformado, regra desconhecida, ou identificador malformado"';
const D = ler(CTL).split(R400);
if (D.length !== 3) throw new Error('o controlador mudou');
saida[CTL] = D[0] + R400 + D[1] + '"Corpo ou identificador malformado"' + D[2];
troca(CTL, 'vazia é a seção sem produto no cardápio"', 'vazia é a seção sem produto no cardápio que entre na mistura"');

// ── a ADR-094 ─────────────────────────────────────────────────────────────────────────────────────
const A = 'e13/textos/ADR-094-a-pizza-de-dois-sabores.md';
troca(A, 'As de 1 a 4 são **do Rafael, de 27/12/2026**. As outras são da rodada.', `As de 1 a 6 e a 8 são **do Rafael, de 27/12/2026**; a 7 é da rodada. Duas respostas dele, **de 28/12/2026**, completam a 6
e a 7: o desconto da escolha única, e a recusa do tamanho que falta em um dos sabores.`);
troca(A, `como
saber que os dois são da Grande.
`, `como
saber que os dois são da Grande. E a opção escolhida precisa existir nos dois: Grande com G não se casam (Decisão 7).
`);
troca(A, `tirar o queijo de meia pizza desconta meio queijo.
`, `tirar o queijo de meia pizza desconta meio queijo.
   **No grupo opcional de escolha única, o desconto vale inteiro** (Rafael, 28/12/2026), dito em um sabor ou nos dois:
   "sem borda" é da pizza, e a mesma pizza não tem dois preços conforme onde se marcou. Cada sabor desconta a parte do
   valor dele, e o que não tem a opção não desconta nada.
`);
troca(A, `| "sem queijo" de −4 só na calabresa | 68 | 83 |
`, `| "sem queijo" de −4 só na calabresa | 68 | 83 |
| "sem borda" de −6 nas duas pizzas, dito em uma ou nas duas | 64 | 79 |
`);
troca(A, 'A C2 garante cada sabor sozinho, e nenhuma metade desconta mais do que a parte dela.',
  'A C2 garante cada sabor sozinho, com os descontos dele, e nenhum sabor\ndesconta mais do que a parte dele.');
troca(A, '| tamanho ou borda diferente entre os dois | 400, com o nome do grupo |',
  '| bordas diferentes, ou tamanhos diferentes que os dois sabores têm | 400, com o nome do grupo |');
troca(A, 'ou tamanho que um dos dois não tem | 409, com o nome dos dois |', 'ou tamanho escolhido que um dos dois não tem | 409, com o nome dos dois |');
troca(A, `
O penúltimo é 409 porque`, `
**O tamanho que falta em um dos dois é 409, e não 400** (Rafael, 28/12/2026): com a Calabresa em "Grande" e o Frango só em
"G", não há escolha igual a fazer. Vale para todo grupo obrigatório de escolha única.

O penúltimo é 409 porque`);

// ── os documentos, no script ──────────────────────────────────────────────────────────────────────
const S = 'e13/aplica-e13.mjs';
troca(S, `vale pela parte do sabor. Grupo de escolha única`, `vale pela parte do sabor — menos no grupo opcional de escolha única, em que ele vale inteiro, dito em um sabor ou nos
dois. Grupo de escolha única`);
troca(S, 'ou com tamanho ou borda diferente | **400** |', 'com bordas diferentes, ou com tamanhos diferentes que os dois têm | **400** |');
troca(S, 'sabor tirado, sem o mesmo tamanho | **409** |', 'sabor tirado, ou tamanho escolhido que um dos dois não tem | **409** |');
troca(S, 'e o 400 vence os\n  dois;', 'e um 400 de outro item\n  vence os dois;');
troca(S, "const PED = 'docs/dominio/pedido.md';\n", `troca(CAT, 'cliente com a lista do que caiu, para reconfirmação (ADR-018).\\n', \`cliente com a lista do que caiu, para reconfirmação (ADR-018).

**O meio a meio tem um 409 sem a lista** (ADR-094): os sabores que não se combinam. O \\\`detail\\\` os nomeia.
\`);
const PED = 'docs/dominio/pedido.md';
`);
troca(S, "const uma = (re, rotulo) => {\n", `troca(D, 'e, na E-11, a ADR-092 — linha 154) | **+54** |', 'e, na E-11, a ADR-092 — linha 154; e, na E-13, a ADR-094 — linha 157) | **+55** |');
const uma = (re, rotulo) => {
`);

// ── o pacote ──────────────────────────────────────────────────────────────────────────────────────
const G = 'e13/APLICAR-e13-v2-a-pizza-de-dois-sabores.md';
const arq = new Set(J.trocas.codigo.map((t) => t.arquivo)).size;
troca(G, 'Procons; dois sabores, e a forma pronta para mais; o adicional de uma metade custa o preço cheio, uma vez; liga-se na\nseção, com exceções.',
  `Procons; dois sabores, e a forma pronta para mais; o adicional de uma metade custa o preço cheio, uma vez; liga-se na
seção, com exceções; o grupo de escolha única vale para a pizza inteira; os tamanhos se casam pelo nome; o desconto numa metade
vale pela metade; o servidor diz quais combinam. **De 28/12/2026:** o desconto da escolha única vale inteiro; o tamanho que
falta em um dos sabores é 409.`);
troca(G, '**`MeioAMeioIT`: oito vermelhos.** O 1, o 2, o 4 e o 5', '**`MeioAMeioIT`: dez vermelhos.** O 1, o 2, o 4, o 5, o 9 e o 10');
troca(G, '61 trocas em 20 arquivos', `${J.trocas.codigo.length} trocas em ${arq} arquivos`);
troca(G, 'O `MeioAMeioTest` tem 12 casos, e o `MeioAMeioIT`, 8.', 'O `MeioAMeioTest` tem 14 casos, e o `MeioAMeioIT`, 10.');
troca(G, 'com os testes que a E-12 deixou: **237**.', 'com os testes que a E-12 deixou: **238**.');
troca(G, 'Money::mais)` | na unidade, `desconto` |', 'Money::mais)` | na unidade, `desconto` e `desconto_da_pizza_inteira` |');
troca(G, 'na unidade, `borda` |', 'na unidade, `borda` e `desconto_da_pizza_inteira` |');
troca(G, 'sai o filtro do `aceitaMeioAMeio` | no `MeioAMeioIT`, o 8 |\n', `sai o filtro do \`aceitaMeioAMeio\` | no \`MeioAMeioIT\`, o 8 |
| M8 | \`MeioAMeio.juntar\` | sai o \`.mais(descontoDitoNoOutro(…))\` | na unidade, \`desconto_da_pizza_inteira\` |
| M9 | \`MeioAMeio.exigirMesmaEscolhaDaPizza\` | sai o \`if\` do \`naoCombinam\` | na unidade, \`tamanho_que_falta_em_um\` |
`);
troca(G, 'ok, docs: 11 arquivos, 27 trocas;', 'ok, docs: 11 arquivos, 29 trocas;');

saida['e13/codigo.json'] = JSON.stringify(J, null, 1) + '\n';
for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
console.log(`ok, maos: ${Object.keys(saida).length} arquivos do pacote; codigo ${J.trocas.codigo.length} trocas em ${arq}`);
