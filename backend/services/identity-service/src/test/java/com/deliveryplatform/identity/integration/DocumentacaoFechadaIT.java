package com.deliveryplatform.identity.integration;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import com.deliveryplatform.identity.support.GeradorDeChaveDeTeste;

/**
 * A documentação viva <b>sem</b> a propriedade — o padrão, e o que sobe em
 * qualquer lugar que não seja o computador de quem desenvolve (ADR-050).
 *
 * <p>Sozinha, esta classe é verde falso: sem token o 401 vem antes de o
 * roteamento decidir se a rota existe. Vale junto do {@link DocumentacaoAbertaIT},
 * que prova que a rota existe e responde OpenAPI quando aberta.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class DocumentacaoFechadaIT {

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
    @DisplayName("sem a propriedade, o /v3/api-docs é 401 — o padrão fecha")
    void o_documento_sem_token_e_401() {
        cliente().get().uri("/v3/api-docs").exchange().expectStatus().isUnauthorized();
    }

    @Test
    @DisplayName("sem a propriedade, a página é 401")
    void a_pagina_sem_token_e_401() {
        cliente().get().uri("/swagger-ui/index.html").exchange().expectStatus().isUnauthorized();
    }
}
