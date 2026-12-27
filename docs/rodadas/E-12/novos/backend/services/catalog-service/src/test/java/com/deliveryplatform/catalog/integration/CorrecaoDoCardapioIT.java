package com.deliveryplatform.catalog.integration;

import com.deliveryplatform.catalog.application.port.out.CategoriaRepositorio;
import com.deliveryplatform.catalog.application.port.out.ProdutoRepositorio;
import com.deliveryplatform.catalog.domain.model.Categoria;
import com.deliveryplatform.catalog.domain.model.EstadoDeDisponibilidade;
import com.deliveryplatform.catalog.domain.model.EstadoDePublicacao;
import com.deliveryplatform.catalog.domain.model.GrupoDeOpcoes;
import com.deliveryplatform.catalog.domain.model.ModoDeControle;
import com.deliveryplatform.catalog.domain.model.Opcao;
import com.deliveryplatform.catalog.domain.model.Produto;
import com.deliveryplatform.catalog.support.IdentityDeMentira;
import com.deliveryplatform.catalog.support.Infraestrutura;
import com.deliveryplatform.catalog.support.MerchantDeMentira;
import com.deliveryplatform.catalog.support.Precos;
import com.deliveryplatform.catalog.support.ProdutoDeTeste;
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

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * A correção do cardápio (ADR-093, critérios 3.1f, 3.1g, 3.1h e 3.2d), contra o Mongo de verdade. O que
 * mudou se afirma <b>pelo banco</b>.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class CorrecaoDoCardapioIT extends Infraestrutura {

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
    private UUID pessoa;
    private String token;
    private Categoria pizzas;
    private Produto pizza;

    /** Uma pizza publicada, na seção "Pizzas" desta loja: 49,90, com "Tamanho" 0, 8 e 16. */
    @BeforeEach
    void umaPizzaNoCardapio() {
        mongo.getCollection("produtos").deleteMany(new Document());
        loja = UUID.randomUUID();
        comPermissoes("ADMINISTRADOR", "VER_PRODUTO", "ALTERAR_PRODUTO");
        pizzas = categorias.salvar(Categoria.nova(loja, "Pizzas", 0));
        Produto nova = Produto.rascunho(loja, pizzas.getId(), "Pizza margherita",
                Precos.reais("49.90"), ModoDeControle.QUALITATIVO, 3);
        nova.acrescentarGrupo(ProdutoDeTeste.tamanho(3));
        nova.publicar();
        pizza = produtos.salvar(nova);
    }

    // ── o produto (3.1f) ────────────────────────────────────────────────────

    @Test
    @DisplayName("1 · corrige nome, descrição, seção e preço de um produto no cardápio, e ele continua no cardápio")
    void corrige_o_produto() {
        Categoria especiais = categorias.salvar(Categoria.nova(loja, "Especiais", 1));

        put(doProduto(), produto(especiais.getId(), "Pizza marguerita", "molho e manjericão", "52.00"))
                .expectStatus().isOk()
                .expectBody()
                .jsonPath("$.nome").isEqualTo("Pizza marguerita")
                .jsonPath("$.estadoDePublicacao").isEqualTo("ATIVO");

        Produto noBanco = noBanco();
        assertThat(noBanco.getNome()).isEqualTo("Pizza marguerita");
        assertThat(noBanco.getDescricao()).isEqualTo("molho e manjericão");
        assertThat(noBanco.getCategoriaId()).isEqualTo(especiais.getId());
        assertThat(noBanco.getPrecoBase()).isEqualTo(Precos.reais("52.00"));
        assertThat(noBanco.getEstadoDePublicacao()).isEqualTo(EstadoDePublicacao.ATIVO);
        assertThat(noBanco.getOrdem()).as("a ordem não vem no corpo, e fica").isEqualTo(3);
        assertThat(noBanco.getGruposDeOpcoes()).isEqualTo(pizza.getGruposDeOpcoes());
    }

    @Test
    @DisplayName("2 · preço zero no cardápio é 400 com a frase, e o produto fica inteiro como estava")
    void preco_zero_no_cardapio() {
        ProblemDetail recusa = put(doProduto(), produto(pizzas.getId(), "Outro nome", "x", "0"))
                .expectStatus().isBadRequest()
                .expectBody(ProblemDetail.class).returnResult().getResponseBody();

        assertThat(recusa.getDetail()).contains("preço zero").doesNotContain("C1");
        assertThat(noBanco().getNome()).isEqualTo("Pizza margherita");
        assertThat(noBanco().getPrecoBase()).isEqualTo(Precos.reais("49.90"));
    }

    @Test
    @DisplayName("3 · mudar para seção de outra loja é 400; com a seção que já estava, ela nem é conferida")
    void secao_do_corpo() {
        Categoria alheia = categorias.salvar(Categoria.nova(UUID.randomUUID(), "Lanches", 0));
        put(doProduto(), produto(alheia.getId(), "Pizza", "x", "50"))
                .expectStatus().isBadRequest();
        assertThat(noBanco().getCategoriaId()).isEqualTo(pizzas.getId());

        Produto antigo = produtos.salvar(Produto.rascunho(loja, UUID.randomUUID(), "Antigo",
                Precos.reais("10.00"), ModoDeControle.QUALITATIVO, 0));
        put(base() + "/produtos/" + antigo.getId(), produto(antigo.getCategoriaId(), "Antigo", "x", "12"))
                .expectStatus().isOk();
    }

    // ── o grupo e a opção (3.1g) ────────────────────────────────────────────

    @Test
    @DisplayName("4 · corrige o nome e os limites do grupo; o máximo além das opções é 400 no cardápio")
    void corrige_o_grupo() {
        put(doGrupo(), "{\"nome\":\"Escolha o tamanho\",\"minEscolhas\":1,\"maxEscolhas\":2}")
                .expectStatus().isOk();
        GrupoDeOpcoes gravado = noBanco().getGruposDeOpcoes().get(0);
        assertThat(gravado.nome()).isEqualTo("Escolha o tamanho");
        assertThat(gravado.maxEscolhas()).isEqualTo(2);
        assertThat(gravado.opcoes()).hasSize(3);

        ProblemDetail recusa = put(doGrupo(), "{\"nome\":\"Tamanho\",\"minEscolhas\":1,\"maxEscolhas\":4}")
                .expectStatus().isBadRequest()
                .expectBody(ProblemDetail.class).returnResult().getResponseBody();
        assertThat(recusa.getDetail()).contains("«Tamanho»").doesNotContain("C4");
        assertThat(noBanco().getGruposDeOpcoes().get(0)).isEqualTo(gravado);
    }

    @Test
    @DisplayName("5 · muda o preço de um tamanho, e os outros ficam — e a cotação passa a usar o novo")
    void corrige_a_opcao() {
        Opcao grande = tamanho().opcoes().get(2);

        put(daOpcao(grande.id()), "{\"nome\":\"Grande\",\"acrescimo\":20.00}").expectStatus().isOk();

        assertThat(tamanho().opcoes()).extracting(Opcao::acrescimo)
                .containsExactly(Precos.reais("0.00"), Precos.reais("8.00"), Precos.reais("20.00"));
        assertThat(noBanco().cotar(1, List.of(grande.id())).precoUnitario())
                .isEqualTo(Precos.reais("69.90"));
    }

    @Test
    @DisplayName("6 · produto, grupo e opção que não são daqui são 404, e o de outra loja responde igual ao inexistente")
    void nao_encontrados() {
        Produto daVizinha = produtos.salvar(Produto.rascunho(UUID.randomUUID(), UUID.randomUUID(),
                "X-Burguer", Precos.reais("20.00"), ModoDeControle.QUALITATIVO, 0));
        String corpo = produto(pizzas.getId(), "Meu agora", "x", "1");

        ProblemDetail alheio = naoEncontrado(base() + "/produtos/" + daVizinha.getId(), corpo);
        ProblemDetail inexistente = naoEncontrado(base() + "/produtos/" + UUID.randomUUID(), corpo);
        assertThat(alheio.getDetail()).isEqualTo(inexistente.getDetail());
        assertThat(produtos.buscarPorId(daVizinha.getId()).orElseThrow().getNome()).isEqualTo("X-Burguer");

        assertThat(naoEncontrado(doProduto() + "/grupos/" + UUID.randomUUID(),
                "{\"nome\":\"T\",\"minEscolhas\":0,\"maxEscolhas\":1}").getDetail()).contains("grupo");
        assertThat(naoEncontrado(daOpcao(UUID.randomUUID()),
                "{\"nome\":\"T\",\"acrescimo\":1}").getDetail()).contains("opção");
    }

    // ── a seção (3.1h) ──────────────────────────────────────────────────────

    @Test
    @DisplayName("7 · renomeia a seção: os produtos dela ficam nela; a de outra loja responde igual à inexistente")
    void renomeia_a_secao() {
        put(base() + "/categorias/" + pizzas.getId(), "{\"nome\":\"Pizzas salgadas\"}")
                .expectStatus().isOk()
                .expectBody().jsonPath("$.nome").isEqualTo("Pizzas salgadas");
        assertThat(categorias.buscarPorId(pizzas.getId()).orElseThrow().getNome()).isEqualTo("Pizzas salgadas");
        assertThat(noBanco().getCategoriaId()).isEqualTo(pizzas.getId());

        Categoria alheia = categorias.salvar(Categoria.nova(UUID.randomUUID(), "Lanches", 0));
        ProblemDetail deOutra = naoEncontrado(base() + "/categorias/" + alheia.getId(), "{\"nome\":\"Minha\"}");
        ProblemDetail inexistente = naoEncontrado(base() + "/categorias/" + UUID.randomUUID(), "{\"nome\":\"Minha\"}");
        assertThat(deOutra.getDetail()).isEqualTo(inexistente.getDetail());
        assertThat(categorias.buscarPorId(alheia.getId()).orElseThrow().getNome()).isEqualTo("Lanches");
    }

    // ── a permissão (3.2d) ──────────────────────────────────────────────────

    /** O atendente do {@code PRD.md}: marca o que acabou, e não altera preço. */
    @Test
    @DisplayName("8 · quem só tem MARCAR_DISPONIBILIDADE marca o produto e a opção, e não corrige nada")
    void quem_so_marca() {
        comPermissoes("COLABORADOR", "VER_PRODUTO", "MARCAR_DISPONIBILIDADE");
        UUID pequena = tamanho().opcoes().get(0).id();

        put(doProduto() + "/disponibilidade", "{\"estado\":\"ACABANDO\"}").expectStatus().isOk();
        put(daOpcao(pequena) + "/disponibilidade", "{\"estado\":\"ESGOTADO_INDETERMINADO\"}")
                .expectStatus().isOk();
        assertThat(noBanco().getDisponibilidade().estado()).isEqualTo(EstadoDeDisponibilidade.ACABANDO);
        assertThat(tamanho().opcoes().get(0).disponivel()).isFalse();

        Map<String, String> correcoes = Map.of(
                doProduto(), produto(pizzas.getId(), "Pizza", "x", "1.00"),
                doGrupo(), "{\"nome\":\"T\",\"minEscolhas\":0,\"maxEscolhas\":1}",
                daOpcao(pequena), "{\"nome\":\"T\",\"acrescimo\":-40}",
                base() + "/categorias/" + pizzas.getId(), "{\"nome\":\"T\"}");
        correcoes.forEach((uri, corpo) -> put(uri, corpo).expectStatus().isForbidden());
        assertThat(noBanco().getPrecoBase()).isEqualTo(Precos.reais("49.90"));
        assertThat(tamanho().opcoes().get(0).acrescimo()).isEqualTo(Precos.reais("0.00"));
        assertThat(categorias.buscarPorId(pizzas.getId()).orElseThrow().getNome()).isEqualTo("Pizzas");
    }

    @Test
    @DisplayName("9 · quem só tem ALTERAR_PRODUTO continua marcando: ninguém perdeu acesso")
    void quem_altera_continua_marcando() {
        put(doProduto() + "/disponibilidade", "{\"estado\":\"ACABANDO\"}").expectStatus().isOk();
    }

    // ── apoio ───────────────────────────────────────────────────────────────

    /** Uma pessoa nova a cada chamada: a autorização tem cache por pessoa e loja (ADR-011). */
    private void comPermissoes(String papel, String... permissoes) {
        pessoa = UUID.randomUUID();
        token = IDENTITY.tokenDe(pessoa);
        MERCHANT.respondeCom(pessoa, loja, papel, List.of(permissoes));
    }

    private Produto noBanco() {
        return produtos.buscarPorId(pizza.getId()).orElseThrow();
    }

    private GrupoDeOpcoes tamanho() {
        return noBanco().getGruposDeOpcoes().get(0);
    }

    private String base() {
        return "/api/v1/merchants/" + loja + "/catalog";
    }

    private String doProduto() {
        return base() + "/produtos/" + pizza.getId();
    }

    private String doGrupo() {
        return doProduto() + "/grupos/" + pizza.getGruposDeOpcoes().get(0).id();
    }

    private String daOpcao(UUID opcaoId) {
        return doGrupo() + "/opcoes/" + opcaoId;
    }

    private static String produto(UUID secao, String nome, String descricao, String preco) {
        return "{\"categoriaId\":\"%s\",\"nome\":\"%s\",\"descricao\":\"%s\",\"precoBase\":%s,\"modoDeControle\":\"QUALITATIVO\"}"
                .formatted(secao, nome, descricao, preco);
    }

    private ProblemDetail naoEncontrado(String uri, String corpo) {
        return put(uri, corpo).expectStatus().isNotFound()
                .expectBody(ProblemDetail.class).returnResult().getResponseBody();
    }

    private RestTestClient.ResponseSpec put(String uri, String corpo) {
        return RestTestClient.bindToServer().baseUrl("http://localhost:" + porta).build()
                .put().uri(uri)
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .body(corpo)
                .exchange();
    }
}
