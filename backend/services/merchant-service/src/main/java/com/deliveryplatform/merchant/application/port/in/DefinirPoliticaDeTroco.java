package com.deliveryplatform.merchant.application.port.in;

import com.deliveryplatform.merchant.domain.model.PoliticaDeTroco;

import java.math.BigDecimal;
import java.util.UUID;

/** Substitui a política de troco da loja (ADR-092). Exige {@code CONFIGURAR_LOJA}. */
public interface DefinirPoliticaDeTroco {

    PoliticaDeTroco definir(UUID lojaId, UUID autorUsuarioId, BigDecimal fundoMaximoDeTroco,
                            boolean aceitaPedidoSemTrocoDisponivel);
}
