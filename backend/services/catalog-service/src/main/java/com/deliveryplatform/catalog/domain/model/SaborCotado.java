package com.deliveryplatform.catalog.domain.model;

import com.deliveryplatform.valuetypes.Money;

import java.util.List;
import java.util.UUID;

/**
 * O outro sabor de um item meio a meio, cotado (ADR-094) — o que o pedido congela dele, com nome e preço.
 *
 * @param precoDoSabor o preço da pizza <b>inteira</b> deste sabor: a base e as escolhas obrigatórias, sem os
 *                     adicionais. É o que a regra da seção recebe
 */
public record SaborCotado(
        UUID produtoId,
        String nomeDoProduto,
        Money precoBase,
        List<OpcaoCotada> opcoes,
        Money precoDoSabor,
        ModoDeControle modoDeControle
) {

    public SaborCotado {
        opcoes = List.copyOf(opcoes);
    }

    static SaborCotado de(LinhaCotada linha) {
        return new SaborCotado(linha.produtoId(), linha.nomeDoProduto(), linha.precoBase(), linha.opcoes(),
                linha.precoDoSabor(), linha.modoDeControle());
    }
}
