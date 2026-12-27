package com.deliveryplatform.catalog.api.dto;

import com.deliveryplatform.catalog.domain.model.ModoDeControle;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * O que o comerciante corrige num produto (ADR-093), substituído inteiro. A forma é a do
 * {@link ProdutoRequest}, sem a {@code ordem}: a tela a deriva na criação, e ninguém a digita.
 */
@Schema(description = "A correção de um produto. Os cinco campos substituem os que havia.")
public record CorrecaoDeProdutoRequest(

        @Schema(description = "A seção do cardápio, que tem de ser desta loja.")
        @NotNull(message = "categoriaId é obrigatório")
        UUID categoriaId,

        @Schema(description = "O nome como o cliente o lê.", example = "Coca-Cola lata")
        @NotBlank(message = "nome é obrigatório")
        String nome,

        @Schema(description = "Opcional. Ausente ou em branco, o produto fica sem descrição.",
                example = "350 ml")
        String descricao,

        @Schema(description = "Em reais, duas casas. Zero é aceito no rascunho e recusado no produto "
                + "publicado (C1).", example = "6.50")
        @NotNull(message = "precoBase é obrigatório")
        BigDecimal precoBase,

        @Schema(description = "SEM_CONTROLE (não acaba) ou QUALITATIVO. Quem passa a SEM_CONTROLE volta "
                + "a disponível.", example = "QUALITATIVO")
        @NotNull(message = "modoDeControle é obrigatório")
        ModoDeControle modoDeControle
) {
}
