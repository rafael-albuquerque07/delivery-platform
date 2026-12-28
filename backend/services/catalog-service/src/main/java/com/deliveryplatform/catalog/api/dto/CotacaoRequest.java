package com.deliveryplatform.catalog.api.dto;

import com.deliveryplatform.catalog.application.port.in.CotarItens.ItemACotar;
import com.deliveryplatform.catalog.application.port.in.CotarItens.SaborACotar;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

/**
 * Os itens a cotar. <b>Sem preço e sem loja</b>: o preço vem do catálogo (invariante 2), e a loja
 * vem da URL (ADR-088, Decisão 1).
 */
public record CotacaoRequest(@NotEmpty List<@Valid @NotNull Item> itens) {

    public record Item(
            @NotNull UUID produtoId,
            @Min(1) int quantidade,
            List<@NotNull UUID> opcoes,
            @Schema(description = "Só no meio a meio (ADR-094): o segundo sabor, com as opções da metade dele. "
                    + "O produtoId do item é o primeiro. Ausente ou vazia, o item é de um sabor só.")
            List<@Valid @NotNull SaborPedido> outrosSabores) {

        ItemACotar paraComando() {
            return new ItemACotar(produtoId, quantidade, opcoes, outrosSabores == null
                    ? List.of()
                    : outrosSabores.stream().map(SaborPedido::paraComando).toList());
        }
    }

    /** O nome é comprido por causa do contrato: o springdoc usa o nome simples, e a resposta tem o dela. */
    public record SaborPedido(@NotNull UUID produtoId, List<@NotNull UUID> opcoes) {

        SaborACotar paraComando() {
            return new SaborACotar(produtoId, opcoes);
        }
    }

    public List<ItemACotar> paraComando() {
        return itens.stream().map(Item::paraComando).toList();
    }
}
