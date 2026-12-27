package com.deliveryplatform.catalog.application.usecase;

import com.deliveryplatform.catalog.application.exception.AcessoNegado;
import com.deliveryplatform.catalog.application.exception.CategoriaNaoEncontrada;
import com.deliveryplatform.catalog.application.port.in.RenomearCategoria;
import com.deliveryplatform.catalog.application.port.out.AutorizacaoComercialPort;
import com.deliveryplatform.catalog.application.port.out.CategoriaRepositorio;
import com.deliveryplatform.catalog.application.port.out.ContextoDeAcesso;
import com.deliveryplatform.catalog.application.port.out.PermissaoDoCatalogo;
import com.deliveryplatform.catalog.domain.model.Categoria;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Corrige o nome de uma seção (ADR-093). <b>{@code ALTERAR_PRODUTO}, e não a {@code CRIAR_PRODUTO} da
 * criação</b>: mexer no que já está no cardápio é alterar, como no produto.
 *
 * <p>Seção inexistente e de outra loja são o mesmo 404 (ADR-056): o identificador está na URL.
 */
@Service
public class RenomearCategoriaService implements RenomearCategoria {

    private final AutorizacaoComercialPort autorizacao;
    private final CategoriaRepositorio categorias;

    public RenomearCategoriaService(AutorizacaoComercialPort autorizacao,
                                    CategoriaRepositorio categorias) {
        this.autorizacao = autorizacao;
        this.categorias = categorias;
    }

    @Override
    public Categoria renomear(UUID estabelecimentoId, UUID categoriaId, String nome) {
        ContextoDeAcesso contexto = autorizacao
                .contexto(estabelecimentoId)
                .orElseThrow(AcessoNegado::new);
        if (!contexto.pode(PermissaoDoCatalogo.ALTERAR_PRODUTO)) {
            throw new AcessoNegado();
        }

        Categoria categoria = categorias.buscarPorId(categoriaId)
                .filter(encontrada -> encontrada.getEstabelecimentoId().equals(estabelecimentoId))
                .orElseThrow(CategoriaNaoEncontrada::new);

        categoria.renomear(nome);

        return categorias.salvar(categoria);
    }
}
