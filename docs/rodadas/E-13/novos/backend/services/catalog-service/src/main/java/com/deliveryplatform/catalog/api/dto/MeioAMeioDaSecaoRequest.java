package com.deliveryplatform.catalog.api.dto;

import com.deliveryplatform.catalog.domain.model.RegraDoMeioAMeio;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/** Se a seção aceita meio a meio, e com que regra de preço (ADR-094). */
@Schema(description = "O meio a meio de uma seção do cardápio.")
public record MeioAMeioDaSecaoRequest(

        @Schema(description = "Ligado, as pizzas desta seção combinam entre si.")
        @NotNull(message = "aceita é obrigatório")
        Boolean aceita,

        @Schema(description = "MEDIA dos sabores, ou o MAIS_CARA. Ausente, é a MEDIA. Ignorada quando desliga.",
                example = "MEDIA")
        RegraDoMeioAMeio regra
) {
}
