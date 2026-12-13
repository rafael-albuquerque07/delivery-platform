package com.deliveryplatform.identity.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Se a documentação viva deste serviço responde sem token — a mesma propriedade
 * do {@code merchant} e do {@code catalog} (ADR-050).
 *
 * <p>{@code false} quando a propriedade não existe. Um valor padrão aberto
 * significaria que esquecer a configuração <b>expõe</b> — e a configuração se
 * esquece. Aqui esquecer fecha.
 *
 * <p><b>Ela não liga a documentação</b> — o springdoc gera o documento de
 * qualquer jeito, e é dele que sai o contrato commitado (ADR-039). Ela liga
 * apenas o <b>acesso sem token</b> a {@code /swagger-ui/**} e
 * {@code /v3/api-docs/**}.
 *
 * @param abertas ligue só no seu computador. ADR-050
 */
@ConfigurationProperties(prefix = "delivery.docs")
public record DocsProperties(boolean abertas) {
}
