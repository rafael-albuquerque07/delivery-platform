package com.deliveryplatform.catalog.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * O nome corrigido de uma seção (ADR-093). A ordem não vem: reordenar é outro ato, com evento
 * ({@code catalogo.md} §8).
 */
@Schema(description = "O nome corrigido de uma seção do cardápio.")
public record CorrecaoDeCategoriaRequest(

        @Schema(description = "O nome da seção.", example = "Pizzas salgadas")
        @NotBlank(message = "nome é obrigatório")
        String nome
) {
}
