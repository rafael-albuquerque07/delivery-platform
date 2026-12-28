package com.deliveryplatform.catalog.application.port.in;

import com.deliveryplatform.catalog.domain.model.Categoria;
import com.deliveryplatform.catalog.domain.model.Produto;
import com.deliveryplatform.catalog.domain.model.RegraDoMeioAMeio;

import java.util.UUID;

/** O lojista liga o meio a meio numa seção, e tira dela um sabor (ADR-094). Exige {@code ALTERAR_PRODUTO}. */
public interface DefinirMeioAMeio {

    /** Com {@code aceita}, a regra nula é a média. Sem, a regra é ignorada. */
    Categoria naSecao(UUID estabelecimentoId, UUID categoriaId, boolean aceita, RegraDoMeioAMeio regra);

    Produto noProduto(UUID estabelecimentoId, UUID produtoId, boolean aceita);
}
