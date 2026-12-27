package com.deliveryplatform.merchant.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * O fuso novo da loja (ADR-092). <b>Sem a lista das zonas no contrato:</b> ela já está no
 * {@code CriarEstabelecimentoRequest}, soldada ao domínio pelo {@code AllowableValuesDoFusoTest}, e uma
 * segunda cópia aqui precisaria da própria solda.
 */
public record FusoHorarioRequest(

        @Schema(description = "Identificador IANA do conjunto brasileiro (M16) — os mesmos valores do "
                + "cadastro da loja.", example = "America/Recife")
        @NotBlank String fusoHorario
) {
}
