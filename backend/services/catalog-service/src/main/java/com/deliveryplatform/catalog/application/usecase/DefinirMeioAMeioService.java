package com.deliveryplatform.catalog.application.usecase;

import com.deliveryplatform.catalog.application.exception.AcessoNegado;
import com.deliveryplatform.catalog.application.exception.CategoriaNaoEncontrada;
import com.deliveryplatform.catalog.application.exception.ProdutoNaoEncontrado;
import com.deliveryplatform.catalog.application.port.in.DefinirMeioAMeio;
import com.deliveryplatform.catalog.application.port.out.AutorizacaoComercialPort;
import com.deliveryplatform.catalog.application.port.out.CategoriaRepositorio;
import com.deliveryplatform.catalog.application.port.out.ContextoDeAcesso;
import com.deliveryplatform.catalog.application.port.out.PermissaoDoCatalogo;
import com.deliveryplatform.catalog.application.port.out.ProdutoRepositorio;
import com.deliveryplatform.catalog.domain.model.Categoria;
import com.deliveryplatform.catalog.domain.model.Produto;
import com.deliveryplatform.catalog.domain.model.RegraDoMeioAMeio;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * O meio a meio, ligado na seção e excetuado no produto (ADR-094), na ordem dos vizinhos: permissão, busca o
 * que é <b>desta</b> loja (ADR-056), altera, grava. Nenhum evento sai: o {@code catalog} não tem outbox.
 */
@Service
public class DefinirMeioAMeioService implements DefinirMeioAMeio {

    private final AutorizacaoComercialPort autorizacao;
    private final CategoriaRepositorio categorias;
    private final ProdutoRepositorio produtos;

    public DefinirMeioAMeioService(AutorizacaoComercialPort autorizacao,
                                   CategoriaRepositorio categorias,
                                   ProdutoRepositorio produtos) {
        this.autorizacao = autorizacao;
        this.categorias = categorias;
        this.produtos = produtos;
    }

    @Override
    public Categoria naSecao(UUID estabelecimentoId, UUID categoriaId, boolean aceita, RegraDoMeioAMeio regra) {
        exigirPermissao(estabelecimentoId);
        Categoria categoria = categorias.buscarPorId(categoriaId)
                .filter(encontrada -> encontrada.getEstabelecimentoId().equals(estabelecimentoId))
                .orElseThrow(CategoriaNaoEncontrada::new);

        if (aceita) {
            categoria.aceitarMeioAMeio(regra);
        } else {
            categoria.recusarMeioAMeio();
        }
        return categorias.salvar(categoria);
    }

    @Override
    public Produto noProduto(UUID estabelecimentoId, UUID produtoId, boolean aceita) {
        exigirPermissao(estabelecimentoId);
        Produto produto = produtos.buscarPorId(produtoId)
                .filter(encontrado -> encontrado.getEstabelecimentoId().equals(estabelecimentoId))
                .orElseThrow(ProdutoNaoEncontrado::new);

        produto.definirMeioAMeio(aceita);
        return produtos.salvar(produto);
    }

    private void exigirPermissao(UUID estabelecimentoId) {
        ContextoDeAcesso contexto = autorizacao
                .contexto(estabelecimentoId)
                .orElseThrow(AcessoNegado::new);
        if (!contexto.pode(PermissaoDoCatalogo.ALTERAR_PRODUTO)) {
            throw new AcessoNegado();
        }
    }
}
