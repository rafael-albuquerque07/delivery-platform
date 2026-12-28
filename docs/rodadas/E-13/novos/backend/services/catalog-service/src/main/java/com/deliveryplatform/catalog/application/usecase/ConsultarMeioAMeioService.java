package com.deliveryplatform.catalog.application.usecase;

import com.deliveryplatform.catalog.application.exception.AcessoNegado;
import com.deliveryplatform.catalog.application.exception.CategoriaNaoEncontrada;
import com.deliveryplatform.catalog.application.port.in.ConsultarMeioAMeio;
import com.deliveryplatform.catalog.application.port.out.AutorizacaoComercialPort;
import com.deliveryplatform.catalog.application.port.out.CategoriaRepositorio;
import com.deliveryplatform.catalog.application.port.out.ContextoDeAcesso;
import com.deliveryplatform.catalog.application.port.out.PermissaoDoCatalogo;
import com.deliveryplatform.catalog.application.port.out.ProdutoRepositorio;
import com.deliveryplatform.catalog.domain.model.EstadoDePublicacao;
import com.deliveryplatform.catalog.domain.model.MeioAMeio;
import com.deliveryplatform.catalog.domain.model.Produto;
import com.deliveryplatform.catalog.domain.model.SaboresQueCombinam;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Lê a seção e separa os sabores que combinam (ADR-094). Entram os que estão <b>no cardápio</b> e que o lojista
 * não tirou da mistura: o rascunho ainda pode mudar de tamanho, e o que está fora do ar não se vende.
 *
 * <p>Percorre as páginas da loja e filtra a seção aqui. É uma consulta do lojista, de vez em quando, e uma loja
 * de bairro cabe em poucas páginas; um método novo na porta não se paga.
 */
@Service
public class ConsultarMeioAMeioService implements ConsultarMeioAMeio {

    private static final int PAGINA = 100;

    private final AutorizacaoComercialPort autorizacao;
    private final CategoriaRepositorio categorias;
    private final ProdutoRepositorio produtos;

    public ConsultarMeioAMeioService(AutorizacaoComercialPort autorizacao,
                                     CategoriaRepositorio categorias,
                                     ProdutoRepositorio produtos) {
        this.autorizacao = autorizacao;
        this.categorias = categorias;
        this.produtos = produtos;
    }

    @Override
    public List<SaboresQueCombinam> daSecao(UUID estabelecimentoId, UUID categoriaId) {
        ContextoDeAcesso contexto = autorizacao
                .contexto(estabelecimentoId)
                .orElseThrow(AcessoNegado::new);
        if (!contexto.pode(PermissaoDoCatalogo.VER_PRODUTO)) {
            throw new AcessoNegado();
        }
        categorias.buscarPorId(categoriaId)
                .filter(secao -> secao.getEstabelecimentoId().equals(estabelecimentoId))
                .orElseThrow(CategoriaNaoEncontrada::new);

        List<Produto> sabores = new ArrayList<>();
        Page<Produto> pagina;
        int numero = 0;
        do {
            pagina = produtos.daLoja(estabelecimentoId, PageRequest.of(numero++, PAGINA));
            pagina.getContent().stream()
                    .filter(produto -> produto.getCategoriaId().equals(categoriaId))
                    .filter(produto -> produto.getEstadoDePublicacao() == EstadoDePublicacao.ATIVO)
                    .filter(Produto::aceitaMeioAMeio)
                    .forEach(sabores::add);
        } while (pagina.hasNext());
        return MeioAMeio.separar(sabores);
    }
}
