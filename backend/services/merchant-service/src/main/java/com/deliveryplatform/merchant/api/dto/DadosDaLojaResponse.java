package com.deliveryplatform.merchant.api.dto;

import com.deliveryplatform.merchant.domain.model.Identificacao;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * O nome, o telefone e o endereço como estão gravados (ADR-092). <b>O documento não vem aqui</b>: tem
 * leitura própria, só para administrador. O fuso também tem a dele.
 */
public record DadosDaLojaResponse(
        String nome,
        @Schema(description = "E.164.", example = "+5581987654321")
        String telefone,
        String enderecoTextual,
        String bairro
) {

    public static DadosDaLojaResponse de(Identificacao identificacao) {
        return new DadosDaLojaResponse(
                identificacao.nome(),
                identificacao.telefone().numero(),
                identificacao.enderecoTextual(),
                identificacao.bairro());
    }
}
