package com.deliveryplatform.merchant.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/**
 * A política de troco, que substitui a que havia (ADR-092). O {@code Boolean} é objeto, e não
 * {@code boolean}: omitido, o primitivo viraria {@code false} e trocaria a resposta da loja sem ninguém
 * ter pedido.
 *
 * <p>O teto do fundo é o tamanho da coluna, {@code NUMERIC(19,2)}, e não um limite de negócio.
 *
 * <p><b>O nome é comprido por causa do contrato:</b> o springdoc nomeia o esquema pelo nome simples da
 * classe, e {@code PoliticaDeTrocoRequest} já é o do cadastro — as duas dividiriam um esquema só.
 */
public record PoliticaDeTrocoDaLojaRequest(

        @Schema(description = "Em reais. O maior troco que a loja consegue dar.", example = "50.00")
        @NotNull @DecimalMax("99999999999999999.99") BigDecimal fundoMaximoDeTroco,

        @Schema(description = "Se a loja aceita o pedido cujo troco passa do fundo.")
        @NotNull Boolean aceitaPedidoSemTrocoDisponivel
) {
}
