package com.deliveryplatform.merchant.api.dto;

import com.deliveryplatform.merchant.application.port.in.CorrigirDocumento.DocumentoDaLoja;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** O documento em vigor, e o histórico das trocas (ADR-092). */
public record DocumentoResponse(

        @Schema(description = "Só dígitos: 11 (CPF) ou 14 (CNPJ).")
        String documento,

        @Schema(description = "Da mais nova para a mais antiga. Vazia quando o documento nunca mudou.")
        List<TrocaResponse> trocas
) {

    public record TrocaResponse(

            @Schema(description = "O que saiu nesta troca, só dígitos.")
            String documentoAnterior,

            @Schema(description = "O usuário que trocou.")
            UUID trocadoPor,

            Instant trocadoEm
    ) {
    }

    public static DocumentoResponse de(DocumentoDaLoja loja) {
        return new DocumentoResponse(
                loja.documento().numero(),
                loja.trocas().stream()
                        .map(troca -> new TrocaResponse(troca.documentoAnterior().numero(),
                                troca.trocadoPor(), troca.trocadoEm()))
                        .toList());
    }
}
