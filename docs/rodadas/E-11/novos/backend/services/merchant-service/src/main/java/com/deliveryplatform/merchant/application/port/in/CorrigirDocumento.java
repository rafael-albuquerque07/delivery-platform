package com.deliveryplatform.merchant.application.port.in;

import com.deliveryplatform.merchant.domain.model.Documento;
import com.deliveryplatform.merchant.domain.model.TrocaDeDocumento;

import java.util.List;
import java.util.UUID;

/**
 * O documento da loja, lido e corrigido (ADR-092). <b>Exige {@code CONFIGURAR_LOJA} e o papel de
 * administrador</b>, nas duas operações.
 *
 * <p>As duas ficam na mesma porta porque dividem a regra de acesso, que é a única coisa difícil aqui.
 */
public interface CorrigirDocumento {

    DocumentoDaLoja daLoja(UUID lojaId, UUID autorUsuarioId);

    DocumentoDaLoja corrigir(UUID lojaId, UUID autorUsuarioId, String documento);

    /** O documento em vigor e as trocas que o trouxeram até aqui, da mais nova para a mais antiga. */
    record DocumentoDaLoja(Documento documento, List<TrocaDeDocumento> trocas) {
    }
}
