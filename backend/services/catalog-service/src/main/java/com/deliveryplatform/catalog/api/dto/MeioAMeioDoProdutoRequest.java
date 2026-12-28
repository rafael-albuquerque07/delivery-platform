package com.deliveryplatform.catalog.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/** Se este sabor entra no meio a meio da seção dele (ADR-094). */
@Schema(description = "A exceção de um sabor no meio a meio da seção.")
public record MeioAMeioDoProdutoRequest(

        @Schema(description = "Falso tira o sabor da mistura; verdadeiro o devolve.")
        @NotNull(message = "aceita é obrigatório")
        Boolean aceita
) {
}
