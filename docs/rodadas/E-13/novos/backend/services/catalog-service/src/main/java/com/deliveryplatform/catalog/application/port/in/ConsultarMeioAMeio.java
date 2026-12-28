package com.deliveryplatform.catalog.application.port.in;

import com.deliveryplatform.catalog.domain.model.SaboresQueCombinam;

import java.util.List;
import java.util.UUID;

/**
 * Quais sabores de uma seção combinam entre si (ADR-094), para o lojista ver antes do cliente. Exige
 * {@code VER_PRODUTO}, e responde com o meio a meio ligado ou desligado.
 */
public interface ConsultarMeioAMeio {

    List<SaboresQueCombinam> daSecao(UUID estabelecimentoId, UUID categoriaId);
}
