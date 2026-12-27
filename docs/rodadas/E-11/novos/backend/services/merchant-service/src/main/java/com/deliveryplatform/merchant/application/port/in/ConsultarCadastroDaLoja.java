package com.deliveryplatform.merchant.application.port.in;

import com.deliveryplatform.merchant.domain.model.Estabelecimento;

import java.util.UUID;

/**
 * A loja como está gravada, para quem a configura (ADR-092). Exige {@code CONFIGURAR_LOJA}, como as
 * escritas: quem lê é quem vai trocar.
 *
 * <p>Devolve o agregado inteiro, e o documento está nele — <b>quem chama não o mostra por aqui</b>: o
 * documento tem leitura própria, só para administrador ({@link CorrigirDocumento}).
 */
public interface ConsultarCadastroDaLoja {

    Estabelecimento daLoja(UUID lojaId, UUID autorUsuarioId);
}
