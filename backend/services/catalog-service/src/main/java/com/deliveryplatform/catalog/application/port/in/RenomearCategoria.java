package com.deliveryplatform.catalog.application.port.in;

import com.deliveryplatform.catalog.domain.model.Categoria;

import java.util.UUID;

/** O comerciante corrige o nome de uma seção do cardápio (ADR-093). */
public interface RenomearCategoria {

    Categoria renomear(UUID estabelecimentoId, UUID categoriaId, String nome);
}
