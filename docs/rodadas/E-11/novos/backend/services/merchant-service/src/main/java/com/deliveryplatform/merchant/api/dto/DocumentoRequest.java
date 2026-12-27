package com.deliveryplatform.merchant.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/** O documento novo da loja (ADR-092). */
public record DocumentoRequest(

        @Schema(description = "CPF ou CNPJ. A máscara é aceita, e volta só com dígitos.")
        @NotBlank String documento
) {
}
