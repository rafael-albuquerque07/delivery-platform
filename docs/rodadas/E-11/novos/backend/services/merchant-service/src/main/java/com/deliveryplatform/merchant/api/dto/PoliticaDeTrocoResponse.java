package com.deliveryplatform.merchant.api.dto;

import com.deliveryplatform.merchant.domain.model.PoliticaDeTroco;

import java.math.BigDecimal;

/** A política de troco como está gravada (ADR-092). */
public record PoliticaDeTrocoResponse(
        BigDecimal fundoMaximoDeTroco,
        boolean aceitaPedidoSemTrocoDisponivel
) {

    public static PoliticaDeTrocoResponse de(PoliticaDeTroco politica) {
        return new PoliticaDeTrocoResponse(
                politica.fundoMaximoDeTroco().valor(), politica.aceitaPedidoSemTrocoDisponivel());
    }
}
