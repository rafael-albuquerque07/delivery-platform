package com.deliveryplatform.merchant.application.port.out;

import com.deliveryplatform.merchant.domain.model.TrocaDeDocumento;

import java.util.List;
import java.util.UUID;

/**
 * O histórico do documento da loja (ADR-092). <b>Dois métodos, e nenhum altera nem apaga:</b> é
 * registro de responsabilidade, somente-inserção.
 */
public interface TrocaDeDocumentoRepositorio {

    void registrar(TrocaDeDocumento troca);

    /** As trocas da loja, da mais nova para a mais antiga. Vazia quando o documento nunca mudou. */
    List<TrocaDeDocumento> daLoja(UUID estabelecimentoId);
}
