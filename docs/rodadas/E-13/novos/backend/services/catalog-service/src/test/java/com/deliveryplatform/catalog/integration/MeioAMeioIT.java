package com.deliveryplatform.catalog.integration;

import com.deliveryplatform.catalog.application.port.out.CategoriaRepositorio;
import com.deliveryplatform.catalog.application.port.out.ProdutoRepositorio;
import com.deliveryplatform.catalog.domain.model.Categoria;
import com.deliveryplatform.catalog.domain.model.Disponibilidade;
import com.deliveryplatform.catalog.domain.model.EstadoDeDisponibilidade;
import com.deliveryplatform.catalog.domain.model.GrupoDeOpcoes;
import com.deliveryplatform.catalog.domain.model.ModoDeControle;
import com.deliveryplatform.catalog.domain.model.Opcao;
import com.deliveryplatform.catalog.domain.model.Produto;
import com.deliveryplatform.catalog.support.IdentityDeMentira;
import com.deliveryplatform.catalog.support.Infraestrutura;
import com.deliveryplatform.catalog.support.MerchantDeMentira;
import com.deliveryplatform.catalog.support.Precos;
import org.bson.Document;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.client.RestTestClient;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * O meio a meio (ADR-094, critério 3.1i), do botão do lojista à cotação, contra o Mongo de verdade. A conta
 * inteira está no {@code MeioAMeioTest}; aqui, que as peças se encontram.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class MeioAMeioIT extends Infraestrutura {

    private static final IdentityDeMentira IDENTITY = IdentityDeMentira.subir();
    private static final MerchantDeMentira MERCHANT = MerchantDeMentira.subir();

    @DynamicPropertySource
    static void apontarParaOsDubles(DynamicPropertyRegistry registry) {
        registry.add("spring.security.oauth2.resourceserver.jwt.jwk-set-uri", IDENTITY::jwksUri);
        registry.add("delivery.jwt.issuer", () -> IdentityDeMentira.EMISSOR);
        registry.add("delivery.jwt.audience", () -> IdentityDeMentira.AUDIENCIA);
        registry.add("delivery.autorizacao.merchant-uri", MERCHANT::uri);
        registry.add("delivery.autorizacao.tempo-de-leitura", () -> "300ms");
    }

    @AfterAll
    static void derrubar() {
        IDENTITY.close();
        MERCHANT.close();
    }

    @LocalServerPort
    int porta;

    @Autowired ProdutoRepositorio produtos;
    @Autowired CategoriaRepositorio categorias;
    @Autowired MongoTemplate mongo;

    private UUID loja;
    private String token;
    private Categoria pizzas;
    private Produto calabresa;
    private Produto camarao;

    /** Duas pizzas na mesma seção: Calabresa Grande a 55, Camarão Grande a 85. O meio a meio, desligado. */
    @BeforeEach
    void duasPizzas() {
        mongo.getCollection("produtos").deleteMany(new Document());
        mongo.getCollection("categorias").deleteMany(new Document());
        loja = UUID.randomUUID();
        UUID pessoa = UUID.randomUUID();
        token = IDENTITY.tokenDe(pessoa);
        MERCHANT.respondeCom(pessoa, loja, "ADMINISTRADOR", List.of("VER_PRODUTO", "ALTERAR_PRODUTO"));
        pizzas = categorias.salvar(Categoria.nova(loja, "Pizzas", 0));
        calabresa = pizza(loja, "Calabresa", 0, "40.00", "15.00");
        camarao = pizza(loja, "Camarão", 1, "60.00", "25.00");
    }

    @Test
    @DisplayName("1 · ligada sem dizer a regra, a seção vende pela média: 55 com 85 dá 70, e o segundo sabor vem na linha")
    @SuppressWarnings("unchecked")
    void liga_e_vende_pela_media() {
        put("/categorias/" + pizzas.getId() + "/meio-a-meio", "{\"aceita\":true}")
                .expectStatus().isOk().expectBody().jsonPath("$.meioAMeio").isEqualTo("MEDIA");
        assertThat(mongo.getCollection("categorias").find().first().getString("meioAMeio"))
                .as("o banco guarda a regra").isEqualTo("MEDIA");

        Map<String, Object> linha = linha(cotar(calabresa, camarao, 2));

        assertThat(dinheiro(linha.get("precoUnitario"))).isEqualByComparingTo("70.00");
        assertThat(dinheiro(linha.get("subtotal"))).isEqualByComparingTo("140.00");
        assertThat(linha).containsEntry("nomeDoProduto", "Calabresa").containsEntry("regraDoMeioAMeio", "MEDIA");
        List<Map<String, Object>> outros = (List<Map<String, Object>>) linha.get("outrosSabores");
        assertThat(outros).hasSize(1);
        assertThat(outros.get(0)).containsEntry("nomeDoProduto", "Camarão");
        assertThat(dinheiro(outros.get(0).get("precoDoSabor"))).isEqualByComparingTo("85.00");
    }

    @Test
    @DisplayName("2 · a loja troca para o mais caro, e a mesma pizza custa 85")
    void troca_a_regra() {
        put("/categorias/" + pizzas.getId() + "/meio-a-meio", "{\"aceita\":true,\"regra\":\"MAIS_CARA\"}")
                .expectStatus().isOk();

        Map<String, Object> linha = linha(cotar(calabresa, camarao, 1));

        assertThat(dinheiro(linha.get("precoUnitario"))).isEqualByComparingTo("85.00");
        assertThat(linha).containsEntry("regraDoMeioAMeio", "MAIS_CARA");
    }

    @Test
    @DisplayName("3 · desligada, ou com o sabor tirado da mistura, é 409 com os nomes; devolvido, vende de novo")
    void desligada_e_com_excecao() {
        String frase = "«Calabresa» e «Camarão» não se combinam em meio a meio nesta loja";
        assertThat(recusa(cotar(calabresa, camarao, 1), 409)).isEqualTo(frase);

        liga();
        put("/produtos/" + camarao.getId() + "/meio-a-meio", "{\"aceita\":false}")
                .expectStatus().isOk().expectBody().jsonPath("$.aceitaMeioAMeio").isEqualTo(false);
        assertThat(recusa(cotar(calabresa, camarao, 1), 409)).isEqualTo(frase);
        assertThat(linha(cotar(camarao, null, 1))).as("a pizza inteira continua vendendo")
                .containsEntry("nomeDoProduto", "Camarão");

        put("/produtos/" + camarao.getId() + "/meio-a-meio", "{\"aceita\":true}").expectStatus().isOk();
        cotar(calabresa, camarao, 1).expectStatus().isOk();
    }

    @Test
    @DisplayName("4 · os dois sabores esgotados voltam juntos na lista do 409, no mesmo item")
    @SuppressWarnings("unchecked")
    void os_dois_esgotados() {
        liga();
        for (Produto p : List.of(calabresa, camarao)) {
            Produto lido = produtos.buscarPorId(p.getId()).orElseThrow();
            lido.marcar(new Disponibilidade(EstadoDeDisponibilidade.ESGOTADO_INDETERMINADO, null, null));
            produtos.salvar(lido);
        }

        List<Map<String, Object>> lista = (List<Map<String, Object>>) cotar(calabresa, camarao, 1)
                .expectStatus().isEqualTo(409)
                .expectBody(Map.class).returnResult().getResponseBody().get("indisponiveis");

        assertThat(lista).extracting(e -> e.get("item")).containsExactly(0, 0);
        assertThat(lista).extracting(e -> e.get("produtoId"))
                .containsExactly(calabresa.getId().toString(), camarao.getId().toString());
    }

    @Test
    @DisplayName("5 · Grande com Média é 400 com o nome do grupo; o mesmo sabor duas vezes também é 400")
    void recusas_da_forma() {
        liga();
        String corpo = corpo(calabresa.getId(), opcao(calabresa, "Grande"),
                camarao.getId(), opcao(camarao, "Média"), 1);
        assertThat(recusa(cotar(corpo), 400)).contains("«Tamanho»");
        assertThat(recusa(cotar(calabresa, calabresa, 1), 400))
                .isEqualTo("o meio a meio leva dois sabores, e diferentes");
    }

    @Test
    @DisplayName("6 · documentos gravados antes da E-13, sem os campos novos: a seção não aceita, e o produto não é exceção")
    void documentos_antigos() {
        mongo.getCollection("categorias").updateMany(new Document(), new Document("$unset", new Document("meioAMeio", "")));
        mongo.getCollection("produtos").updateMany(new Document(), new Document("$unset", new Document("foraDoMeioAMeio", "")));

        cotar(calabresa, camarao, 1).expectStatus().isEqualTo(409);
        liga();
        cotar(calabresa, camarao, 1).expectStatus().isOk();
    }

    @Test
    @DisplayName("7 · sabores que não combinam no primeiro item, e um defeito de quem chama no segundo: o 400 vence")
    void o_defeito_de_quem_chama_vence() {
        String item = "{\"produtoId\":\"%s\",\"quantidade\":1,\"opcoes\":[\"%s\"]%s}";
        String naoCombinam = item.formatted(calabresa.getId(), opcao(calabresa, "Grande"),
                ",\"outrosSabores\":[{\"produtoId\":\"%s\",\"opcoes\":[\"%s\"]}]"
                        .formatted(camarao.getId(), opcao(camarao, "Grande")));
        String opcaoAlheia = item.formatted(calabresa.getId(), opcao(camarao, "Grande"), "");

        cotar("{\"itens\":[" + naoCombinam + "," + opcaoAlheia + "]}").expectStatus().isEqualTo(400);
        cotar("{\"itens\":[" + naoCombinam + "]}").expectStatus().isEqualTo(409);
    }

    @Test
    @DisplayName("8 · a leitura diz quais combinam: as duas juntas; tirada da mistura ou fora do ar, a pizza sai da conta")
    void quais_combinam() {
        assertThat(conjuntos()).isEqualTo(List.of(List.of("Calabresa", "Camarão")));

        put("/produtos/" + camarao.getId() + "/meio-a-meio", "{\"aceita\":false}").expectStatus().isOk();
        assertThat(conjuntos()).isEqualTo(List.of(List.of("Calabresa")));

        Produto lida = produtos.buscarPorId(calabresa.getId()).orElseThrow();
        lida.inativar();
        produtos.salvar(lida);
        assertThat(conjuntos()).isEmpty();
    }

    @Test
    @DisplayName("9 · a seção e a pizza de outra loja respondem 404 igual às inexistentes, nas três rotas, e nada muda")
    void de_outra_loja_nas_rotas() {
        UUID vizinha = UUID.randomUUID();
        Categoria secaoAlheia = categorias.salvar(Categoria.nova(vizinha, "Da vizinha", 0));
        Produto pizzaAlheia = pizza(vizinha, "Portuguesa", 0, "50.00", "20.00");
        String semSecao = "esta seção não existe mais no cardápio; recarregue a página";

        for (UUID secao : List.of(secaoAlheia.getId(), UUID.randomUUID())) {
            assertThat(recusa(put("/categorias/" + secao + "/meio-a-meio", "{\"aceita\":true}"), 404))
                    .isEqualTo(semSecao);
            assertThat(recusa(lerCombinam(secao), 404)).isEqualTo(semSecao);
        }
        for (UUID produto : List.of(pizzaAlheia.getId(), UUID.randomUUID())) {
            assertThat(recusa(put("/produtos/" + produto + "/meio-a-meio", "{\"aceita\":false}"), 404))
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
        Produto pizzaAlheia = pizza(UUID.randomUUID(), "Portuguesa", 0, "50.00", "20.00");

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

    /** A ordem é de cada pizza: com a mesma, a listagem desempata pelo id, que é sorteado. */
    private Produto pizza(UUID daLoja, String nome, int ordem, String base, String grande) {
        Produto p = Produto.rascunho(daLoja, pizzas.getId(), nome, Precos.reais(base), ModoDeControle.QUALITATIVO,
                ordem);
        p.acrescentarGrupo(GrupoDeOpcoes.novo("Tamanho", 1, 1, 0, List.of(
                Opcao.nova("Média", Precos.reais("0.00"), 0), Opcao.nova("Grande", Precos.reais(grande), 1))));
        p.publicar();
        return produtos.salvar(p);
    }

    private static UUID opcao(Produto produto, String nome) {
        return produto.getGruposDeOpcoes().get(0).opcoes().stream()
                .filter(o -> o.nome().equals(nome)).findFirst().orElseThrow().id();
    }

    private void liga() {
        put("/categorias/" + pizzas.getId() + "/meio-a-meio", "{\"aceita\":true}").expectStatus().isOk();
    }

    /** As duas na Grande; sem a segunda, o item comum. */
    private RestTestClient.ResponseSpec cotar(Produto primeira, Produto segunda, int quantidade) {
        return cotar(segunda == null
                ? "{\"itens\":[{\"produtoId\":\"%s\",\"quantidade\":%d,\"opcoes\":[\"%s\"]}]}"
                        .formatted(primeira.getId(), quantidade, opcao(primeira, "Grande"))
                : corpo(primeira.getId(), opcao(primeira, "Grande"), segunda.getId(), opcao(segunda, "Grande"),
                        quantidade));
    }

    private static String corpo(UUID primeira, UUID opcaoDaPrimeira, UUID segunda, UUID opcaoDaSegunda, int quantidade) {
        return ("{\"itens\":[{\"produtoId\":\"%s\",\"quantidade\":%d,\"opcoes\":[\"%s\"],"
                + "\"outrosSabores\":[{\"produtoId\":\"%s\",\"opcoes\":[\"%s\"]}]}]}")
                .formatted(primeira, quantidade, opcaoDaPrimeira, segunda, opcaoDaSegunda);
    }

    private RestTestClient.ResponseSpec cotar(String corpo) {
        return cliente().post().uri("/internal/merchants/" + loja + "/catalog/quote")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON).body(corpo).exchange();
    }

    @SuppressWarnings("unchecked")
    private List<List<String>> conjuntos() {
        List<Map<String, Object>> corpo = lerCombinam(pizzas.getId())
                .expectStatus().isOk().expectBody(List.class).returnResult().getResponseBody();
        return corpo.stream()
                .map(um -> ((List<Map<String, Object>>) um.get("sabores")).stream()
                        .map(sabor -> sabor.get("nome").toString()).toList())
                .toList();
    }

    private RestTestClient.ResponseSpec lerCombinam(UUID secao) {
        return cliente().get()
                .uri("/api/v1/merchants/" + loja + "/catalog/categorias/" + secao + "/meio-a-meio")
                .header("Authorization", "Bearer " + token).exchange();
    }

    private RestTestClient.ResponseSpec put(String caminho, String corpo) {
        return cliente().put().uri("/api/v1/merchants/" + loja + "/catalog" + caminho)
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON).body(corpo).exchange();
    }

    private RestTestClient cliente() {
        return RestTestClient.bindToServer().baseUrl("http://localhost:" + porta).build();
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> linha(RestTestClient.ResponseSpec resposta) {
        Map<String, Object> corpo = resposta.expectStatus().isOk()
                .expectBody(Map.class).returnResult().getResponseBody();
        return ((List<Map<String, Object>>) corpo.get("linhas")).get(0);
    }

    private static String recusa(RestTestClient.ResponseSpec resposta, int codigo) {
        return resposta.expectStatus().isEqualTo(codigo)
                .expectBody(ProblemDetail.class).returnResult().getResponseBody().getDetail();
    }

    private static BigDecimal dinheiro(Object valor) {
        return new BigDecimal(valor.toString());
    }
}
