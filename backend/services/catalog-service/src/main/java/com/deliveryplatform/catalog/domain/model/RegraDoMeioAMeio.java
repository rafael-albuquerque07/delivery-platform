package com.deliveryplatform.catalog.domain.model;

import com.deliveryplatform.valuetypes.Money;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Quanto custa uma pizza de dois sabores, a partir do preço inteiro de cada um (ADR-094). Quem escolhe é a
 * loja, por seção; <b>a que nasce é a {@code MEDIA}</b>.
 */
public enum RegraDoMeioAMeio {

    /** A soma dos sabores dividida pelo número deles — meia de cada, pelo preço de cada. */
    MEDIA {
        @Override
        Money precoDe(List<Money> sabores) {
            return parteDe(sabores);
        }
    },

    /** O preço do sabor mais caro. A tela que a oferecer deve avisar o lojista do que os
     * Procons dizem dela (ADR-094). */
    MAIS_CARA {
        @Override
        Money precoDe(List<Money> sabores) {
            return sabores.stream().max(Money::compareTo).orElseThrow();
        }
    };

    abstract Money precoDe(List<Money> sabores);

    /** A soma dos valores dividida pelo número deles, com o arredondamento da ADR-009. */
    static Money parteDe(List<Money> valores) {
        BigDecimal soma = valores.stream().map(Money::valor).reduce(BigDecimal.ZERO, BigDecimal::add);
        return Money.de(soma.divide(BigDecimal.valueOf(valores.size()), Money.ESCALA, RoundingMode.HALF_UP));
    }
}
