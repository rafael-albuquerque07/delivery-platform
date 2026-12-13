package com.deliveryplatform.identity.integration;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import com.deliveryplatform.identity.support.GeradorDeChaveDeTeste;

/**
 * A documentação viva com {@code delivery.docs.abertas=true} — ADR-050, emenda da I-1.
 *
 * <p>É a metade que prova alguma coisa: 200 <b>e</b> um corpo OpenAPI. O
 * {@link DocumentacaoFechadaIT} sozinho seria verde falso, porque sem token o
 * 401 vem antes de o roteamento decidir se a rota existe.
 *
 * <p>Classe própria, e não um caso a mais noutra: a propriedade muda a cadeia
 * de filtros, e o Spring guarda um contexto por configuração. A mesma forma do
 * par do {@code merchant}.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = "delivery.docs.abertas=true")
@Testcontainers
class DocumentacaoAbertaIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17-alpine");

    @DynamicPropertySource
    static void chaveDeAssinatura(DynamicPropertyRegistry registry) {
        registry.add("delivery.jwt.private-key-path", GeradorDeChaveDeTeste::caminhoDaChaveUnica);
    }

    @LocalServerPort
    int porta;

    private RestTestClient cliente() {
        return RestTestClient.bindToServer().baseUrl("http://localhost:" + porta).build();
    }

    @Test
    @DisplayName("o /v3/api-docs responde sem token — e responde OpenAPI")
    void o_documento_responde_sem_token() {
        String corpo = cliente().get().uri("/v3/api-docs")
                .exchange()
                .expectStatus().isOk()
                .expectBody(String.class)
                .returnResult().getResponseBody();

        assertThat(corpo)
                .as("sem a chave, este teste não distinguiria 'está aberto' de 'a rota "
                        + "devolveu qualquer coisa'")
                .contains("\"openapi\"");
    }

    @Test
    @DisplayName("a página responde sem token — o springdoc-ui está no classpath")
    void a_pagina_responde_sem_token() {
        String corpo = cliente().get().uri("/swagger-ui/index.html")
                .exchange()
                .expectStatus().isOk()
                .expectBody(String.class)
                .returnResult().getResponseBody();

        assertThat(corpo).contains("swagger-ui");
    }

    @Test
    @DisplayName("abrir a documentação não abre o resto — a rota que não é pública continua 401")
    void o_resto_continua_fechado() {
        cliente().get().uri("/api/v1/qualquer-coisa")
                .exchange()
                .expectStatus().isUnauthorized();
    }
}
