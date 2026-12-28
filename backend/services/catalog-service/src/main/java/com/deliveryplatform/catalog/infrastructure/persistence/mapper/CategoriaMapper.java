package com.deliveryplatform.catalog.infrastructure.persistence.mapper;

import com.deliveryplatform.catalog.domain.model.Categoria;
import com.deliveryplatform.catalog.domain.model.RegraDoMeioAMeio;
import com.deliveryplatform.catalog.infrastructure.persistence.entity.CategoriaDocumento;

/**
 * Um caminho de mapeamento só, nos dois sentidos — a regra do {@link ProdutoMapper}.
 *
 * <p>Sem a conversão em {@code DocumentoIlegivel} que o produto tem: um documento
 * corrompido aqui é defeito nosso, e sai 500 — pelo motivo {@code INTEGRIDADE} (ADR-063)
 * ou, na regra do meio a meio que o código não conhece, pela
 * {@code IllegalArgumentException}, que não tem tratador. É o status que o
 * {@code DocumentoIlegivel} também daria.
 */
public final class CategoriaMapper {

    private CategoriaMapper() {
    }

    public static CategoriaDocumento paraDocumento(Categoria categoria) {
        return new CategoriaDocumento(
                categoria.getId(),
                categoria.getEstabelecimentoId(),
                categoria.getNome(),
                categoria.getOrdem(),
                categoria.isAtiva(),
                categoria.getMeioAMeio() == null ? null : categoria.getMeioAMeio().name(),
                categoria.getVersao());
    }

    public static Categoria paraDominio(CategoriaDocumento doc) {
        Categoria categoria = Categoria.reconstituir(
                doc.id(), doc.estabelecimentoId(), doc.nome(), doc.ordem(), doc.ativa(),
                doc.versao());
        if (doc.meioAMeio() != null) {
            categoria.aceitarMeioAMeio(RegraDoMeioAMeio.valueOf(doc.meioAMeio()));
        }
        return categoria;
    }
}
