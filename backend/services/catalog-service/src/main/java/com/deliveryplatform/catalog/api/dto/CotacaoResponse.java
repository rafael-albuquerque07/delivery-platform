package com.deliveryplatform.catalog.api.dto;

import com.deliveryplatform.catalog.application.port.in.CotarItens.Cotacao;
import com.deliveryplatform.catalog.domain.model.LinhaCotada;
import com.deliveryplatform.catalog.domain.model.ModoDeControle;
import com.deliveryplatform.catalog.domain.model.OpcaoCotada;
import com.deliveryplatform.catalog.domain.model.RegraDoMeioAMeio;
import com.deliveryplatform.catalog.domain.model.SaborCotado;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * A cotação: uma linha por item do pedido, na ordem do pedido, e o subtotal dos itens. Dinheiro
 * sai como número, como o {@code precoBase} das outras respostas do {@code catalog}.
 */
public record CotacaoResponse(List<Linha> linhas, BigDecimal subtotalDosItens, Instant cotadoEm) {

    public static CotacaoResponse de(Cotacao cotacao) {
        return new CotacaoResponse(
                cotacao.linhas().stream().map(Linha::de).toList(),
                cotacao.subtotalDosItens().valor(),
                cotacao.cotadoEm());
    }

    public record Linha(
            UUID produtoId,
            String nomeDoProduto,
            BigDecimal precoBase,
            List<Opcao> opcoes,
            @Schema(description = "O preço inteiro deste sabor: a base e as escolhas obrigatórias, sem os adicionais.")
            BigDecimal precoDoSabor,
            BigDecimal precoUnitario,
            int quantidade,
            BigDecimal subtotal,
            ModoDeControle modoDeControle,
            @Schema(description = "O segundo sabor do meio a meio (ADR-094). Vazia no item de um sabor só.")
            List<SaborDaLinha> outrosSabores,
            @Schema(description = "A regra que fez o preço do meio a meio. Nula no item de um sabor só.")
            RegraDoMeioAMeio regraDoMeioAMeio) {

        static Linha de(LinhaCotada l) {
            return new Linha(l.produtoId(), l.nomeDoProduto(), l.precoBase().valor(),
                    l.opcoes().stream().map(Opcao::de).toList(),
                    l.precoDoSabor().valor(), l.precoUnitario().valor(), l.quantidade(),
                    l.subtotal().valor(), l.modoDeControle(),
                    l.outrosSabores().stream().map(SaborDaLinha::de).toList(), l.regraDoMeioAMeio());
        }
    }

    public record SaborDaLinha(
            UUID produtoId,
            String nomeDoProduto,
            BigDecimal precoBase,
            List<Opcao> opcoes,
            BigDecimal precoDoSabor,
            ModoDeControle modoDeControle) {

        static SaborDaLinha de(SaborCotado s) {
            return new SaborDaLinha(s.produtoId(), s.nomeDoProduto(), s.precoBase().valor(),
                    s.opcoes().stream().map(Opcao::de).toList(), s.precoDoSabor().valor(),
                    s.modoDeControle());
        }
    }

    public record Opcao(UUID opcaoId, String nomeDoGrupo, String nomeDaOpcao, BigDecimal acrescimo) {

        static Opcao de(OpcaoCotada o) {
            return new Opcao(o.opcaoId(), o.nomeDoGrupo(), o.nomeDaOpcao(), o.acrescimo().valor());
        }
    }
}
