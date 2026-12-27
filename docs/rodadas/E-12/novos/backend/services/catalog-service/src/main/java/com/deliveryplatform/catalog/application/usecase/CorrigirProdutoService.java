package com.deliveryplatform.catalog.application.usecase;

import com.deliveryplatform.catalog.application.exception.AcessoNegado;
import com.deliveryplatform.catalog.application.exception.ProdutoNaoEncontrado;
import com.deliveryplatform.catalog.application.port.in.CorrigirProduto;
import com.deliveryplatform.catalog.application.port.out.AutorizacaoComercialPort;
import com.deliveryplatform.catalog.application.port.out.CategoriaRepositorio;
import com.deliveryplatform.catalog.application.port.out.ContextoDeAcesso;
import com.deliveryplatform.catalog.application.port.out.PermissaoDoCatalogo;
import com.deliveryplatform.catalog.application.port.out.ProdutoRepositorio;
import com.deliveryplatform.catalog.domain.exception.RegraDoCatalogoViolada;
import com.deliveryplatform.catalog.domain.model.Produto;
import org.springframework.stereotype.Service;

import java.util.UUID;
import java.util.function.Consumer;

/**
 * A correção do produto, do grupo e da opção (ADR-093), na ordem do {@code MontarOpcoesService}:
 * permissão, busca o produto <b>desta</b> loja — de outra é o 404 de inexistente (ADR-056) —, corrige
 * pela raiz, grava. As regras são do agregado.
 *
 * <p><b>A seção só é conferida quando muda.</b> A regra é a do {@code CriarProdutoService} (ADR-066), e
 * vale na escrita: um produto antigo, cuja seção não resolve, ainda pode ter o preço corrigido.
 *
 * <p><b>Nenhum evento sai</b>, pelo mesmo motivo da publicação: o {@code catalog} não tem outbox, e o
 * consumidor do {@code ProdutoAlteradoV1} não tem código.
 */
@Service
public class CorrigirProdutoService implements CorrigirProduto {

    private final AutorizacaoComercialPort autorizacao;
    private final CategoriaRepositorio categorias;
    private final ProdutoRepositorio produtos;

    public CorrigirProdutoService(AutorizacaoComercialPort autorizacao,
                                  CategoriaRepositorio categorias,
                                  ProdutoRepositorio produtos) {
        this.autorizacao = autorizacao;
        this.categorias = categorias;
        this.produtos = produtos;
    }

    @Override
    public Produto corrigir(UUID estabelecimentoId, UUID produtoId, Correcao correcao) {
        return alterar(estabelecimentoId, produtoId, produto -> {
            if (!correcao.categoriaId().equals(produto.getCategoriaId())) {
                exigirSecaoDestaLoja(estabelecimentoId, correcao.categoriaId());
            }
            produto.corrigir(correcao.categoriaId(), correcao.nome(), correcao.descricao(),
                    correcao.precoBase(), correcao.modoDeControle());
        });
    }

    @Override
    public Produto corrigirGrupo(UUID estabelecimentoId, UUID produtoId, UUID grupoId,
                                 CorrecaoDeGrupo correcao) {
        return alterar(estabelecimentoId, produtoId, produto -> produto.corrigirGrupo(
                grupoId, correcao.nome(), correcao.minEscolhas(), correcao.maxEscolhas()));
    }

    @Override
    public Produto corrigirOpcao(UUID estabelecimentoId, UUID produtoId, UUID grupoId, UUID opcaoId,
                                 CorrecaoDeOpcao correcao) {
        return alterar(estabelecimentoId, produtoId, produto -> produto.corrigirOpcao(
                grupoId, opcaoId, correcao.nome(), correcao.acrescimo()));
    }

    private Produto alterar(UUID estabelecimentoId, UUID produtoId, Consumer<Produto> correcao) {
        ContextoDeAcesso contexto = autorizacao
                .contexto(estabelecimentoId)
                .orElseThrow(AcessoNegado::new);
        if (!contexto.pode(PermissaoDoCatalogo.ALTERAR_PRODUTO)) {
            throw new AcessoNegado();
        }

        Produto produto = produtos.buscarPorId(produtoId)
                .filter(encontrado -> encontrado.getEstabelecimentoId().equals(estabelecimentoId))
                .orElseThrow(ProdutoNaoEncontrado::new);

        correcao.accept(produto);

        return produtos.salvar(produto);
    }

    private void exigirSecaoDestaLoja(UUID estabelecimentoId, UUID categoriaId) {
        categorias.buscarPorId(categoriaId)
                .filter(categoria -> categoria.getEstabelecimentoId().equals(estabelecimentoId))
                .orElseThrow(() -> new RegraDoCatalogoViolada(
                        RegraDoCatalogoViolada.Motivo.CATEGORIA_NAO_ENCONTRADA,
                        "a categoria da correção não existe nesta loja"));
    }
}
