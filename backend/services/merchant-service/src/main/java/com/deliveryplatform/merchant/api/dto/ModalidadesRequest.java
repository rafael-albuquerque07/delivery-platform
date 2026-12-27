package com.deliveryplatform.merchant.api.dto;

import com.deliveryplatform.merchant.domain.model.MetodoPagamento;
import com.deliveryplatform.merchant.domain.model.Modalidade;
import com.deliveryplatform.merchant.domain.model.TipoDeOperacao;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

import java.util.Map;
import java.util.Set;

/**
 * O tipo de operação e a matriz inteira, que substituem os que havia (ADR-092). <b>O mapa vazio e a
 * modalidade sem forma de pagar não são forma</b>: são a M12, e vão ao agregado, como no cadastro.
 */
public record ModalidadesRequest(

        @NotNull TipoDeOperacao tipoDeOperacao,

        @Schema(description = "Uma entrada por modalidade que a loja aceita, com as formas de pagar dela. "
                + "A que sai leva o pedido mínimo junto; a que entra começa sem mínimo; e sem RETIRADA o "
                + "desconto de retirada volta a zero.")
        @NotNull Map<Modalidade, @NotNull Set<@NotNull MetodoPagamento>> metodosPorModalidade
) {
}
