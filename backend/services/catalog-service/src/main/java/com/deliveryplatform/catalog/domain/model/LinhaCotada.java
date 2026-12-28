package com.deliveryplatform.catalog.domain.model;

import com.deliveryplatform.valuetypes.Money;

import java.util.List;
import java.util.UUID;

/**
 * Um item do pedido, cotado: o que a T01 vai congelar (ADR-018, ADR-088).
 *
 * <p>Os nomes vão junto do preço porque é isso que se congela — o produto e a opção podem mudar de
 * nome amanhã, e o pedido de hoje continua dizendo o que foi vendido.
 *
 * <p><b>O item meio a meio</b> (ADR-094) é o mesmo tipo: os campos do produto são os do primeiro sabor, e o
 * segundo vem em {@code outrosSabores}. No item comum a lista é vazia e a regra é nula. A lista não diz
 * "segundo sabor" de propósito: três sabores são uma lista maior, e não outro formato.
 *
 * @param opcoes           na ordem dos grupos e, dentro do grupo, na ordem das opções
 * @param precoDoSabor     a base e as escolhas obrigatórias, sem os adicionais
 * @param precoUnitario    no item comum, {@code precoBase + Σ acrescimo}; no meio a meio, a conta do
 *                         {@link MeioAMeio}
 * @param subtotal         {@code precoUnitario × quantidade}
 * @param regraDoMeioAMeio a regra que a seção usava na hora, congelada com o preço; nula no item comum
 */
public record LinhaCotada(
        UUID produtoId,
        String nomeDoProduto,
        Money precoBase,
        List<OpcaoCotada> opcoes,
        Money precoDoSabor,
        Money precoUnitario,
        int quantidade,
        Money subtotal,
        ModoDeControle modoDeControle,
        List<SaborCotado> outrosSabores,
        RegraDoMeioAMeio regraDoMeioAMeio
) {

    public LinhaCotada {
        opcoes = List.copyOf(opcoes);
        outrosSabores = List.copyOf(outrosSabores);
    }
}
