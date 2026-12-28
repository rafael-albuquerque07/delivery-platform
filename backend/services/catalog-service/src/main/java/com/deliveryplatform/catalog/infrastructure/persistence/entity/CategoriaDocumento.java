package com.deliveryplatform.catalog.infrastructure.persistence.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.UUID;

/**
 * A categoria gravada (ADR-064). Os campos do {@code catalogo.md} §1, o id e a
 * versão.
 *
 * <p><b>Com {@code @Version}</b>, pelo precedente do {@link ProdutoDocumento}
 * (ADR-052). A categoria tem dois escritores desde a E-13 — renomear (ADR-093) e o meio a
 * meio (ADR-094) —, e é ela que recusa a gravação simultânea. Nasceu com a coleção, antes
 * de haver quem a disputasse, e por isso nenhum documento está sem o campo.
 */
@Document(collection = "categorias")
public record CategoriaDocumento(
        @Id UUID id,
        UUID estabelecimentoId,
        String nome,
        int ordem,
        boolean ativa,
        /* A regra do meio a meio, em texto. Nula, e ausente nos documentos de antes da E-13: não aceita. */
        String meioAMeio,
        /* Long e não long: nula diz ao Spring Data que o documento é novo (ADR-052). */
        @Version Long versao
) {
}
