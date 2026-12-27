package com.deliveryplatform.merchant.domain.exception;

/**
 * Trocar o fuso com a loja dentro do horário de funcionamento — 409 (ADR-092).
 *
 * <p><b>409 e não 400:</b> o pedido é legítimo, e é a hora que não permite. O mesmo corpo passa
 * depois que a loja fechar.
 */
public class FusoComALojaNoHorario extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public FusoComALojaNoHorario() {
        super("o fuso só muda com a loja fora do horário de funcionamento");
    }
}
