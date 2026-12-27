package com.deliveryplatform.catalog.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * O que o comerciante corrige num grupo (ADR-093). A C3 é do {@code GrupoDeOpcoes}, como no
 * {@link GrupoRequest}; as opções têm rota própria.
 */
@Schema(description = "A correção de um grupo. Os três campos substituem os que havia; as opções ficam.")
public record CorrecaoDeGrupoRequest(

        @Schema(description = "A pergunta, como o cliente a lê.", example = "Tamanho")
        @NotBlank(message = "nome é obrigatório")
        String nome,

        @Schema(description = "Quantas o cliente tem de escolher. Zero é grupo opcional.", example = "1")
        @NotNull(message = "minEscolhas é obrigatório")
        Integer minEscolhas,

        @Schema(description = "Quantas o cliente pode escolher, no máximo. Pelo menos 1, e nunca menor "
                + "que o mínimo.", example = "1")
        @NotNull(message = "maxEscolhas é obrigatório")
        Integer maxEscolhas
) {
}
