package com.deliveryplatform.merchant.application.port.in;

import com.deliveryplatform.merchant.domain.model.MetodoPagamento;
import com.deliveryplatform.merchant.domain.model.Modalidade;
import com.deliveryplatform.merchant.domain.model.Operacao;
import com.deliveryplatform.merchant.domain.model.TipoDeOperacao;

import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Substitui o tipo de operação e a matriz de modalidades e formas de pagar (ADR-092). Exige
 * {@code CONFIGURAR_LOJA}. O pedido mínimo e o desconto de retirada acompanham a matriz.
 */
public interface DefinirModalidades {

    Operacao definir(UUID lojaId, UUID autorUsuarioId, TipoDeOperacao tipo,
                     Map<Modalidade, Set<MetodoPagamento>> metodosPorModalidade);
}
