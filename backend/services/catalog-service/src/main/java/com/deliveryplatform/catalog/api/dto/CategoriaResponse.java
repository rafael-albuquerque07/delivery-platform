package com.deliveryplatform.catalog.api.dto;

import com.deliveryplatform.catalog.domain.model.Categoria;
import com.deliveryplatform.catalog.domain.model.RegraDoMeioAMeio;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

/**
 * A seção como a lista a mostra — e como o {@code POST} a devolve: a mesma forma nos
 * dois, para que a tela acrescente a criada à lista sem reler (ADR-064 §3).
 *
 * <p>Sem {@code estabelecimentoId}: ele está na URL de quem pediu.
 */
public record CategoriaResponse(
        UUID id,
        String nome,
        int ordem,
        boolean ativa,
        @Schema(description = "Como os sabores desta seção se misturam em meio a meio. Nula quando ela não aceita.")
        RegraDoMeioAMeio meioAMeio
) {

    public static CategoriaResponse de(Categoria categoria) {
        return new CategoriaResponse(
                categoria.getId(), categoria.getNome(), categoria.getOrdem(), categoria.isAtiva(),
                categoria.getMeioAMeio());
    }
}
