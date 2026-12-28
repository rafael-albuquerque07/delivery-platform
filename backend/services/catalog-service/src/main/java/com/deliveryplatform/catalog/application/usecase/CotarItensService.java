package com.deliveryplatform.catalog.application.usecase;

import com.deliveryplatform.catalog.application.exception.AcessoNegado;
import com.deliveryplatform.catalog.application.exception.ItensIndisponiveis;
import com.deliveryplatform.catalog.application.exception.ItensIndisponiveis.Indisponivel;
import com.deliveryplatform.catalog.application.port.in.CotarItens;
import com.deliveryplatform.catalog.application.port.out.AutorizacaoComercialPort;
import com.deliveryplatform.catalog.application.port.out.CategoriaRepositorio;
import com.deliveryplatform.catalog.application.port.out.ProdutoRepositorio;
import com.deliveryplatform.catalog.domain.exception.OpcoesIndisponiveis;
import com.deliveryplatform.catalog.domain.exception.RegraDoCatalogoViolada;
import com.deliveryplatform.catalog.domain.exception.RegraDoCatalogoViolada.Motivo;
import com.deliveryplatform.catalog.domain.model.Categoria;
import com.deliveryplatform.catalog.domain.model.LinhaCotada;
import com.deliveryplatform.catalog.domain.model.MeioAMeio;
import com.deliveryplatform.catalog.domain.model.Produto;
import com.deliveryplatform.valuetypes.Money;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

/**
 * Cota os itens de um pedido: valida a seleção e precifica (ADR-018, ADR-088).
 *
 * <p><b>A ordem é a decisão</b> (ADR-088, Decisões 5 a 7):
 *
 * <ol>
 *   <li><b>autoriza pela loja da URL</b> — sem vínculo ativo, 403, e nenhum produto é lido;</li>
 *   <li><b>lê os produtos numa ida só</b>, e cada um a cada cotação: sem cache (ADR-034);</li>
 *   <li>para cada item, na ordem do pedido: produto inexistente, de outra loja ou não vendável
 *       (C6, C10) <b>vai para a lista</b> e o laço segue; produto vendável é cotado pelo agregado,
 *       que confere a estrutura primeiro — o 400 interrompe tudo — e depois junta <b>todas</b> as
 *       opções escolhidas indisponíveis;</li>
 *   <li>lista não vazia, 409 com a lista inteira.</li>
 * </ol>
 *
 * <p><b>No item meio a meio</b> (ADR-094), o passo 3 vale para cada sabor, e tudo o que caiu dos dois vai
 * para a lista. Com os dois em pé, o {@code MeioAMeio} confere se combinam e faz o preço. A forma — dois
 * sabores, e diferentes — é conferida antes de qualquer produto ser lido: é erro de quem chama. Os sabores que
 * não se combinam são 409 também, e só saem no fim, quando a lista está vazia.
 *
 * <p>Inexistente e de outra loja caem do mesmo jeito: as duas situações respondem o mesmo (M7).
 */
@Service
public class CotarItensService implements CotarItens {

    private final AutorizacaoComercialPort autorizacao;
    private final CategoriaRepositorio categorias;
    private final ProdutoRepositorio produtos;
    private final Clock relogio;

    public CotarItensService(AutorizacaoComercialPort autorizacao, CategoriaRepositorio categorias,
                             ProdutoRepositorio produtos, Clock relogio) {
        this.autorizacao = autorizacao;
        this.categorias = categorias;
        this.produtos = produtos;
        this.relogio = relogio;
    }

    @Override
    public Cotacao cotar(UUID estabelecimentoId, List<ItemACotar> itens) {
        // O vínculo ativo basta, sem permissão: a cotação só lê preço de cardápio (ADR-088, Decisão 2).
        autorizacao.contexto(estabelecimentoId).orElseThrow(AcessoNegado::new);

        itens.stream()
                .filter(item -> !item.outrosSabores().isEmpty())
                .forEach(item -> MeioAMeio.exigirForma(
                        item.sabores().stream().map(SaborACotar::produtoId).toList()));

        Map<UUID, Produto> lidos = produtos
                .buscarPorIds(itens.stream().flatMap(item -> item.sabores().stream())
                        .map(SaborACotar::produtoId).distinct().toList())
                .stream()
                .collect(Collectors.toMap(Produto::getId, Function.identity()));

        List<LinhaCotada> linhas = new ArrayList<>();
        List<Indisponivel> indisponiveis = new ArrayList<>();
        RegraDoCatalogoViolada naoCombinam = null;
        for (int i = 0; i < itens.size(); i++) {
            ItemACotar item = itens.get(i);
            List<Produto> sabores = new ArrayList<>();
            List<LinhaCotada> cotados = new ArrayList<>();
            for (SaborACotar sabor : item.sabores()) {
                Produto produto = lidos.get(sabor.produtoId());
                if (produto == null
                        || !produto.getEstabelecimentoId().equals(estabelecimentoId)
                        || !produto.vendavel()) {
                    indisponiveis.add(new Indisponivel(i, sabor.produtoId(), null));
                    continue;
                }
                try {
                    cotados.add(produto.cotar(item.quantidade(), sabor.opcoes()));
                    sabores.add(produto);
                } catch (OpcoesIndisponiveis caidas) {
                    for (UUID opcao : caidas.opcoes()) {
                        indisponiveis.add(new Indisponivel(i, sabor.produtoId(), opcao));
                    }
                }
            }
            if (cotados.size() < item.sabores().size()) {
                continue;
            }
            try {
                linhas.add(cotados.size() == 1 ? cotados.get(0) : juntar(estabelecimentoId, sabores, cotados));
            } catch (RegraDoCatalogoViolada recusa) {
                // O 409 espera o fim da lista: um defeito de quem chama, num item adiante, vence (ADR-088).
                if (recusa.motivo() != Motivo.MEIO_A_MEIO_NAO_COMBINAM) {
                    throw recusa;
                }
                naoCombinam = naoCombinam == null ? recusa : naoCombinam;
            }
        }

        if (!indisponiveis.isEmpty()) {
            throw new ItensIndisponiveis(indisponiveis);
        }
        if (naoCombinam != null) {
            throw naoCombinam;
        }
        Money subtotal = linhas.stream().map(LinhaCotada::subtotal).reduce(Money.ZERO, Money::mais);
        return new Cotacao(linhas, subtotal, Instant.now(relogio));
    }

    /** A seção é lida só quando há meio a meio: o item comum continua numa ida só ao banco. */
    private LinhaCotada juntar(UUID estabelecimentoId, List<Produto> sabores, List<LinhaCotada> cotados) {
        Optional<Categoria> secao = categorias.buscarPorId(sabores.get(0).getCategoriaId())
                .filter(categoria -> categoria.getEstabelecimentoId().equals(estabelecimentoId));
        return MeioAMeio.juntar(MeioAMeio.regraDe(secao, sabores), sabores, cotados);
    }
}
