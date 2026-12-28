package com.deliveryplatform.catalog.api.dto;

import com.deliveryplatform.catalog.domain.model.SaboresQueCombinam;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;
import java.util.UUID;

/** Um conjunto de sabores que se misturam em qualquer tamanho (ADR-094). */
@Schema(description = "Sabores do cardápio que combinam entre si em qualquer tamanho.")
public record SaboresQueCombinamResponse(

        List<SaborResponse> sabores,

        @Schema(description = "O que estes sabores têm igual, como o tamanho. Vazia quando nenhum pede uma "
                + "escolha obrigatória para a pizza inteira.")
        List<EscolhaResponse> escolhas
) {

    public record SaborResponse(UUID produtoId, String nome) {
    }

    public record EscolhaResponse(String grupo, List<String> opcoes) {
    }

    public static SaboresQueCombinamResponse de(SaboresQueCombinam conjunto) {
        return new SaboresQueCombinamResponse(
                conjunto.sabores().stream()
                        .map(sabor -> new SaborResponse(sabor.getId(), sabor.getNome())).toList(),
                conjunto.escolhas().stream()
                        .map(escolha -> new EscolhaResponse(escolha.grupo(), escolha.opcoes())).toList());
    }
}
