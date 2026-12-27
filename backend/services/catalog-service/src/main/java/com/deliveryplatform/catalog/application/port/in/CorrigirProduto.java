package com.deliveryplatform.catalog.application.port.in;

import com.deliveryplatform.catalog.domain.model.ModoDeControle;
import com.deliveryplatform.catalog.domain.model.Produto;
import com.deliveryplatform.valuetypes.Money;

import java.util.UUID;

/**
 * O comerciante corrige o que já cadastrou no produto (ADR-093). As três exigem
 * {@code ALTERAR_PRODUTO}, valem no cardápio e fora dele, e devolvem o produto inteiro.
 */
public interface CorrigirProduto {

    Produto corrigir(UUID estabelecimentoId, UUID produtoId, Correcao correcao);

    Produto corrigirGrupo(UUID estabelecimentoId, UUID produtoId, UUID grupoId,
                          CorrecaoDeGrupo correcao);

    Produto corrigirOpcao(UUID estabelecimentoId, UUID produtoId, UUID grupoId, UUID opcaoId,
                          CorrecaoDeOpcao correcao);

    /** Os cinco substituem os que havia. A {@code descricao} ausente é "sem descrição". */
    record Correcao(UUID categoriaId, String nome, String descricao, Money precoBase,
                    ModoDeControle modoDeControle) {
    }

    record CorrecaoDeGrupo(String nome, int minEscolhas, int maxEscolhas) {
    }

    record CorrecaoDeOpcao(String nome, Money acrescimo) {
    }
}
