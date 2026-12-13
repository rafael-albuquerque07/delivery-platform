package com.deliveryplatform.identity.integration;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.function.IntSupplier;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestFactory;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import com.deliveryplatform.identity.support.GeradorDeChaveDeTeste;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * O contrato congelado do {@code identity} declara as recusas que cada rota
 * devolve — e só elas (ADR-053). A mesma forma do {@code ContratoDeErrosIT} do
 * {@code catalog} e do {@code merchant}: uma lista de provocações, e dela as duas
 * direções.
 *
 * <p>Nada sobre o corpo, e nada sobre códigos de protocolo (405, 406, 415) — ver
 * o do {@code catalog}.
 *
 * <p><b>As quatro rotas são públicas</b> (o {@code SecurityConfig}), e nenhuma
 * tem o 401 de quem chega sem token. O 401 do login é outro: a recusa da
 * credencial, a mesma para todo motivo (ADR-037 §7). O JWKS não recusa nada, e
 * não declara nada.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class ContratoDeErrosIT {

    private static final String CODIGO = "/api/v1/auth/verification-code";
    private static final String CADASTRO = "/api/v1/auth/signup";
    private static final String LOGIN = "/api/v1/auth/login";

    /** O que o contrato declara e nenhum caso provoca. Hoje: nada. */
    private static final Map<String, String> NAO_PROVOCAVEIS = Map.of();

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17-alpine");

    @DynamicPropertySource
    static void chaveDeAssinatura(DynamicPropertyRegistry registry) {
        registry.add("delivery.jwt.private-key-path", GeradorDeChaveDeTeste::caminhoDaChaveUnica);
    }

    @LocalServerPort
    int porta;

    // ── as provocações ──────────────────────────────────────────────────────

    record Provocacao(String metodo, String caminho, int codigo, String como, IntSupplier chamada) {
        String chave() {
            return metodo + " " + caminho + " " + codigo;
        }
    }

    private List<Provocacao> provocacoes() {
        return List.of(
                new Provocacao("POST", CODIGO, 400, "telefone que não normaliza (ADR-042 §5)",
                        () -> post(CODIGO, "{\"telefone\":\"abc\"}")),

                new Provocacao("POST", CADASTRO, 400, "código que nunca foi pedido (ADR-042 §5)",
                        () -> post(CADASTRO, "{\"telefone\":\"11911119901\",\"codigo\":\"123456\","
                                + "\"nome\":\"Marli\",\"senha\":\"senha-da-marli\"}")),

                new Provocacao("POST", LOGIN, 400, "corpo sem a senha",
                        () -> post(LOGIN, "{\"telefone\":\"11911119902\"}")),
                new Provocacao("POST", LOGIN, 401, "telefone sem conta (ADR-037 §7)",
                        () -> post(LOGIN, "{\"telefone\":\"11911119903\",\"senha\":\"senha-da-marli\"}")));
    }

    // ── as duas direções ────────────────────────────────────────────────────

    @TestFactory
    @DisplayName("cada recusa provocada por HTTP está declarada na operação do contrato")
    Stream<DynamicTest> cada_recusa_provocada_esta_no_contrato() {
        return provocacoes().stream().map(p -> DynamicTest.dynamicTest(
                p.chave() + " — " + p.como(),
                () -> {
                    assertThat(p.chamada().getAsInt())
                            .as("a rota devolveu outro código para: %s", p.como())
                            .isEqualTo(p.codigo());
                    assertThat(codigosDeclarados(p.metodo(), p.caminho()))
                            .as("o contrato não declara %s em %s %s", p.codigo(), p.metodo(), p.caminho())
                            .contains(String.valueOf(p.codigo()));
                }));
    }

    @Test
    @DisplayName("todo código de erro do contrato tem provocação — o contrato não incha")
    void nada_declarado_sem_provocacao() throws Exception {
        Set<String> provocados = new TreeSet<>();
        provocacoes().forEach(p -> provocados.add(p.chave()));

        Set<String> declarados = new TreeSet<>();
        JsonNode caminhos = contrato().path("paths");
        for (Iterator<Map.Entry<String, JsonNode>> it = caminhos.fields(); it.hasNext(); ) {
            Map.Entry<String, JsonNode> caminho = it.next();
            for (Iterator<Map.Entry<String, JsonNode>> ops = caminho.getValue().fields(); ops.hasNext(); ) {
                Map.Entry<String, JsonNode> op = ops.next();
                op.getValue().path("responses").fieldNames().forEachRemaining(codigo -> {
                    if (!codigo.startsWith("2")) {
                        declarados.add(op.getKey().toUpperCase() + " " + caminho.getKey() + " " + codigo);
                    }
                });
            }
        }

        declarados.removeAll(NAO_PROVOCAVEIS.keySet());
        assertThat(provocados)
                .as("declarado no contrato sem nenhuma provocação que o produza")
                .containsAll(declarados);
    }

    /**
     * Resposta de erro sem corpo declarado. Sem {@code content = @Content} no
     * {@code @ApiResponse}, o springdoc copia o tipo de retorno do método para
     * ela — ver o do {@code merchant}.
     */
    @Test
    @DisplayName("nenhuma resposta de erro declara o corpo do 200")
    void erro_nao_declara_corpo() throws Exception {
        Set<String> comCorpo = new TreeSet<>();
        JsonNode caminhos = contrato().path("paths");
        for (Iterator<Map.Entry<String, JsonNode>> it = caminhos.fields(); it.hasNext(); ) {
            Map.Entry<String, JsonNode> caminho = it.next();
            for (Iterator<Map.Entry<String, JsonNode>> ops = caminho.getValue().fields(); ops.hasNext(); ) {
                Map.Entry<String, JsonNode> op = ops.next();
                op.getValue().path("responses").fields().forEachRemaining(r -> {
                    if (!r.getKey().startsWith("2") && r.getValue().has("content")) {
                        comCorpo.add(op.getKey().toUpperCase() + " " + caminho.getKey() + " " + r.getKey());
                    }
                });
            }
        }
        assertThat(comCorpo).as("erro com corpo declarado — o corpo não é afirmado (ADR-053)").isEmpty();
    }

    // ── apoio ───────────────────────────────────────────────────────────────

    private int post(String uri, String corpo) {
        return RestTestClient.bindToServer().baseUrl("http://localhost:" + porta).build()
                .post().uri(uri)
                .contentType(MediaType.APPLICATION_JSON)
                .body(corpo)
                .exchange().returnResult(String.class).getStatus().value();
    }

    private static Set<String> codigosDeclarados(String metodo, String caminho) throws Exception {
        Set<String> codigos = new TreeSet<>();
        contrato().path("paths").path(caminho).path(metodo.toLowerCase())
                .path("responses").fieldNames().forEachRemaining(codigos::add);
        return codigos;
    }

    private static JsonNode contrato() throws Exception {
        return new ObjectMapper().readTree(Files.readString(arquivoDoContrato()));
    }

    /** A mesma busca do {@code ContratoOpenApiIT}. */
    private static Path arquivoDoContrato() {
        Path atual = Path.of("").toAbsolutePath();
        while (atual != null && !Files.isDirectory(atual.resolve("contracts"))) {
            atual = atual.getParent();
        }
        if (atual == null) {
            throw new IllegalStateException(
                    "não encontrei o diretório contracts/ subindo a partir de "
                            + Path.of("").toAbsolutePath());
        }
        return atual.resolve("contracts").resolve("openapi").resolve("identity-service.json");
    }
}
