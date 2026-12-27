package com.deliveryplatform.merchant.api.dto;

import com.deliveryplatform.merchant.domain.model.MetodoPagamento;
import com.deliveryplatform.merchant.domain.model.Modalidade;
import com.deliveryplatform.merchant.domain.model.Operacao;
import com.deliveryplatform.merchant.domain.model.TipoDeOperacao;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

/** O tipo de operação e a matriz como estão gravados (ADR-092). */
public record ModalidadesResponse(
        TipoDeOperacao tipoDeOperacao,
        Map<Modalidade, Set<MetodoPagamento>> metodosPorModalidade
) {

    /** Na ordem dos enums: o {@code Set.copyOf} do domínio não tem ordem, e o corpo mudaria a cada leitura. */
    public static ModalidadesResponse de(Operacao operacao) {
        Map<Modalidade, Set<MetodoPagamento>> porModalidade = new EnumMap<>(Modalidade.class);
        operacao.metodosPorModalidade()
                .forEach((modalidade, metodos) -> porModalidade.put(modalidade, EnumSet.copyOf(metodos)));
        return new ModalidadesResponse(operacao.tipoDeOperacao(), porModalidade);
    }
}
