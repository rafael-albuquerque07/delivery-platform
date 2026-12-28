package com.deliveryplatform.catalog.application.port.in;

import com.deliveryplatform.catalog.domain.model.LinhaCotada;
import com.deliveryplatform.valuetypes.Money;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Stream;

/** A cotação dos itens de um pedido, na loja da URL (ADR-018, ADR-088). */
public interface CotarItens {

    Cotacao cotar(UUID estabelecimentoId, List<ItemACotar> itens);

    /**
     * Um item como quem chama o monta: o produto, a quantidade e as opções escolhidas. No meio a meio, o
     * produto é o primeiro sabor, e {@code outrosSabores} traz o segundo com as opções dele (ADR-094).
     */
    record ItemACotar(UUID produtoId, int quantidade, List<UUID> opcoes, List<SaborACotar> outrosSabores) {

        public ItemACotar {
            opcoes = opcoes == null ? List.of() : List.copyOf(opcoes);
            outrosSabores = outrosSabores == null ? List.of() : List.copyOf(outrosSabores);
        }

        /** Todos os sabores, o primeiro inclusive. Um só, no item comum. */
        public List<SaborACotar> sabores() {
            return Stream.concat(Stream.of(new SaborACotar(produtoId, opcoes)), outrosSabores.stream()).toList();
        }
    }

    /** Um sabor do meio a meio: o produto, e as opções da metade dele. */
    record SaborACotar(UUID produtoId, List<UUID> opcoes) {

        public SaborACotar {
            opcoes = opcoes == null ? List.of() : List.copyOf(opcoes);
        }
    }

    /** Uma linha por item, na ordem do pedido, e a marca da cotação (ADR-018, emenda de 26/08). */
    record Cotacao(List<LinhaCotada> linhas, Money subtotalDosItens, Instant cotadoEm) {

        public Cotacao {
            linhas = List.copyOf(linhas);
        }
    }
}
