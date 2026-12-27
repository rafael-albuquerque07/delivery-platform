package com.deliveryplatform.merchant.infrastructure.persistence.entity;

import com.deliveryplatform.merchant.domain.model.Documento;
import com.deliveryplatform.merchant.domain.model.TrocaDeDocumento;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

/**
 * Uma linha do histórico do documento (ADR-092). Estrutura vem de
 * {@code V10__cria_troca_de_documento.sql}; {@code ddl-auto: validate} recusa subir se os dois
 * divergirem.
 *
 * <p>Sem mapper à parte: são cinco campos, sem coleção e sem regra na volta além da do
 * {@code Documento}.
 */
@Entity
@Table(name = "troca_de_documento")
public class TrocaDeDocumentoJpaEntity {

    @Id
    private UUID id;

    @Column(name = "estabelecimento_id", nullable = false, updatable = false)
    private UUID estabelecimentoId;

    @Column(name = "documento_anterior", nullable = false, updatable = false, length = 14)
    private String documentoAnterior;

    @Column(name = "trocado_por", nullable = false, updatable = false)
    private UUID trocadoPor;

    @Column(name = "trocado_em", nullable = false, updatable = false)
    private Instant trocadoEm;

    protected TrocaDeDocumentoJpaEntity() {
        // exigido pelo JPA
    }

    public TrocaDeDocumentoJpaEntity(TrocaDeDocumento troca) {
        this.id = troca.id();
        this.estabelecimentoId = troca.estabelecimentoId();
        this.documentoAnterior = troca.documentoAnterior().numero();
        this.trocadoPor = troca.trocadoPor();
        this.trocadoEm = troca.trocadoEm();
    }

    public TrocaDeDocumento paraDominio() {
        return new TrocaDeDocumento(
                id, estabelecimentoId, new Documento(documentoAnterior), trocadoPor, trocadoEm);
    }
}
