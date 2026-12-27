package com.deliveryplatform.merchant.application.port.in;

import com.deliveryplatform.merchant.domain.model.Identificacao;

import java.util.UUID;

/**
 * Corrige o nome, o telefone, o endereço e o bairro da loja (ADR-092). Exige {@code CONFIGURAR_LOJA}.
 *
 * <p>Os valores chegam crus: é construindo que o domínio recusa, e a recusa tem de acontecer dentro do
 * caso de uso.
 */
public interface CorrigirDadosDaLoja {

    Identificacao corrigir(UUID lojaId, UUID autorUsuarioId, DadosPedidos pedido);

    record DadosPedidos(String nome, String telefone, String enderecoTextual, String bairro) {
    }
}
