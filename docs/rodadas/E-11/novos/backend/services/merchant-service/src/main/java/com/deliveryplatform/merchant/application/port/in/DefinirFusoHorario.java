package com.deliveryplatform.merchant.application.port.in;

import com.deliveryplatform.merchant.domain.model.FusoHorario;

import java.util.UUID;

/**
 * Troca o fuso da loja (ADR-092). Exige {@code CONFIGURAR_LOJA}, e a loja fora do horário de
 * funcionamento.
 */
public interface DefinirFusoHorario {

    FusoHorario definir(UUID lojaId, UUID autorUsuarioId, String fusoHorario);
}
