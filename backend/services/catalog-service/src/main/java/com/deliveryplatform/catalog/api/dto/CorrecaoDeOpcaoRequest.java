package com.deliveryplatform.catalog.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/**
 * O que o comerciante corrige numa opção (ADR-093): o nome e o acréscimo. Zero e negativo são aceitos,
 * como no {@link OpcaoRequest}. A disponibilidade não muda por aqui.
 */
@Schema(description = "A correção de uma opção. Os dois campos substituem os que havia.")
public record CorrecaoDeOpcaoRequest(

        @Schema(description = "O nome como o cliente o lê.", example = "Grande")
        @NotBlank(message = "nome é obrigatório")
        String nome,

        @Schema(description = "Em reais, duas casas. Zero e negativo são aceitos.", example = "10.00")
        @NotNull(message = "acrescimo é obrigatório")
        BigDecimal acrescimo
) {
}
