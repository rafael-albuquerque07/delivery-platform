package com.deliveryplatform.catalog.domain.model;

import java.util.List;

/**
 * Um conjunto de sabores que se misturam em qualquer tamanho (ADR-094): os mesmos grupos obrigatórios de
 * escolha única, com as mesmas opções, comparados pelo nome.
 *
 * @param escolhas o que os sabores deste conjunto têm em comum, com os nomes do primeiro deles
 */
public record SaboresQueCombinam(List<Produto> sabores, List<EscolhaDaPizza> escolhas) {

    /** Um grupo que vale para a pizza inteira, e as opções dele: "Tamanho", com "Média" e "Grande". */
    public record EscolhaDaPizza(String grupo, List<String> opcoes) {

        public EscolhaDaPizza {
            opcoes = List.copyOf(opcoes);
        }
    }

    public SaboresQueCombinam {
        sabores = List.copyOf(sabores);
        escolhas = List.copyOf(escolhas);
    }
}
