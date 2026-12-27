package com.deliveryplatform.merchant.api.dto;

import com.deliveryplatform.merchant.domain.model.FusoHorario;
import io.swagger.v3.oas.annotations.media.Schema;

/** O fuso como está gravado (ADR-092). */
public record FusoHorarioResponse(
        @Schema(description = "Identificador IANA.", example = "America/Recife")
        String fusoHorario
) {

    public static FusoHorarioResponse de(FusoHorario fuso) {
        return new FusoHorarioResponse(fuso.identificador());
    }
}
