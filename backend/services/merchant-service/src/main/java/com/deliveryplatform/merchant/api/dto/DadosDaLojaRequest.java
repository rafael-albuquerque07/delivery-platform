package com.deliveryplatform.merchant.api.dto;

import com.deliveryplatform.merchant.application.port.in.CorrigirDadosDaLoja.DadosPedidos;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Os quatro dados, que substituem os que havia (ADR-092). Os tamanhos são os das colunas de
 * {@code V1__cria_estabelecimento.sql}: sem eles, o texto longo passaria daqui e cairia no banco, como
 * 500.
 */
public record DadosDaLojaRequest(

        @NotBlank @Size(min = 1, max = 120) String nome,

        @Schema(description = "Com DDD. A máscara é aceita, e volta em E.164.", example = "(81) 98765-4321")
        @NotBlank String telefone,

        @NotBlank @Size(min = 1, max = 240) String enderecoTextual,

        @NotBlank @Size(min = 1, max = 80) String bairro
) {

    public DadosPedidos paraComando() {
        return new DadosPedidos(nome, telefone, enderecoTextual, bairro);
    }
}
