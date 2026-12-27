package com.deliveryplatform.merchant.domain.model;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/**
 * O registro de que o documento da loja mudou: qual saiu, quem trocou e quando (ADR-092).
 *
 * <p>Só entra linha, e nenhuma sai nem muda — a forma do {@code recuperacao-de-acesso.md} §5. Existe
 * porque a titularidade se confere contra o cadastro, e o documento está nele (ADR-029 §3): quem
 * confere um pedido de recuperação precisa ver que ele mudou.
 *
 * <p>O documento novo não vai aqui: é o da loja, ou o {@code documentoAnterior} da troca seguinte.
 */
public record TrocaDeDocumento(
        UUID id,
        UUID estabelecimentoId,
        Documento documentoAnterior,
        UUID trocadoPor,
        Instant trocadoEm) {

    public TrocaDeDocumento {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(estabelecimentoId, "estabelecimentoId");
        Objects.requireNonNull(documentoAnterior, "documentoAnterior");
        Objects.requireNonNull(trocadoPor, "trocadoPor");
        Objects.requireNonNull(trocadoEm, "trocadoEm");
    }
}
