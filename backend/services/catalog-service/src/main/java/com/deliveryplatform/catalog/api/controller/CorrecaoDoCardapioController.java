package com.deliveryplatform.catalog.api.controller;

import com.deliveryplatform.catalog.api.dto.CategoriaResponse;
import com.deliveryplatform.catalog.api.dto.CorrecaoDeCategoriaRequest;
import com.deliveryplatform.catalog.api.dto.CorrecaoDeGrupoRequest;
import com.deliveryplatform.catalog.api.dto.CorrecaoDeOpcaoRequest;
import com.deliveryplatform.catalog.api.dto.CorrecaoDeProdutoRequest;
import com.deliveryplatform.catalog.api.dto.ProdutoResponse;
import com.deliveryplatform.catalog.application.port.in.CorrigirProduto;
import com.deliveryplatform.catalog.application.port.in.RenomearCategoria;
import com.deliveryplatform.valuetypes.Money;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * A correção do cardápio (ADR-093): o produto, o grupo, a opção e o nome da seção. Quatro {@code PUT}, cada
 * um na URL do que corrige, sob {@code ALTERAR_PRODUTO}. A criação continua no {@code ProdutoController} e no
 * {@code CategoriaController}.
 *
 * <p><b>Sem 409 declarado</b>, como na composição (ADR-077): a gravação concorrente ainda pode dar o do
 * {@code @Version} (ADR-052), e provocá-lo exigiria costura no código de produção.
 */
@RestController
@RequestMapping("/api/v1/merchants/{estabelecimentoId}/catalog")
public class CorrecaoDoCardapioController {

    private final CorrigirProduto produtos;
    private final RenomearCategoria categorias;

    public CorrecaoDoCardapioController(CorrigirProduto produtos, RenomearCategoria categorias) {
        this.produtos = produtos;
        this.categorias = categorias;
    }

    /**
     * A seção, o nome, a descrição, o preço e o modo de controle, substituídos juntos. O produto publicado
     * continua publicado, e a correção que a publicação recusaria é recusada aqui, sem mudar nada.
     */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "O produto corrigido, no mesmo estado de publicação"),
            @ApiResponse(responseCode = "400", description = "Corpo malformado, preço negativo (C1), seção que não existe nesta loja (ADR-066), ou, com o produto publicado, a recusa da publicação recobrada (C1, C2); ou identificador malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem ALTERAR_PRODUTO, loja inexistente ou merchant indisponível — a mesma recusa", content = @Content),
            @ApiResponse(responseCode = "404", description = "O produto não existe nesta loja — inexistente ou de outra loja, a mesma resposta (ADR-056)", content = @Content)
    })
    @PutMapping(path = "/produtos/{produtoId}",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Corrige um produto",
            description = "Exige ALTERAR_PRODUTO. Substitui seção, nome, descrição, preço e modo de controle. Vale no cardápio e fora dele; no publicado, as invariantes da publicação são recobradas. Pedido já feito não muda.")
    public ProdutoResponse corrigirProduto(
            @PathVariable UUID estabelecimentoId,
            @PathVariable UUID produtoId,
            @Valid @RequestBody CorrecaoDeProdutoRequest pedido) {

        return ProdutoResponse.de(produtos.corrigir(estabelecimentoId, produtoId,
                new CorrigirProduto.Correcao(pedido.categoriaId(), pedido.nome(), pedido.descricao(),
                        Money.de(pedido.precoBase()), pedido.modoDeControle())));
    }

    /**
     * O nome e os limites do grupo. Aumentar o máximo além das opções que existem é recusado no produto
     * publicado (C4), e aceito no rascunho.
     */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "O produto, com o grupo corrigido"),
            @ApiResponse(responseCode = "400", description = "Corpo malformado, limites do grupo (C3), ou, com o produto publicado, a recusa da publicação recobrada (C2, C4, C5); ou identificador malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem ALTERAR_PRODUTO, loja inexistente ou merchant indisponível — a mesma recusa", content = @Content),
            @ApiResponse(responseCode = "404", description = "O produto não existe nesta loja (ADR-056), ou o grupo não existe neste produto", content = @Content)
    })
    @PutMapping(path = "/produtos/{produtoId}/grupos/{grupoId}",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Corrige um grupo de opções",
            description = "Exige ALTERAR_PRODUTO. Substitui o nome e os limites de escolha; as opções ficam. No produto publicado, as invariantes da publicação são recobradas.")
    public ProdutoResponse corrigirGrupo(
            @PathVariable UUID estabelecimentoId,
            @PathVariable UUID produtoId,
            @PathVariable UUID grupoId,
            @Valid @RequestBody CorrecaoDeGrupoRequest pedido) {

        return ProdutoResponse.de(produtos.corrigirGrupo(estabelecimentoId, produtoId, grupoId,
                new CorrigirProduto.CorrecaoDeGrupo(
                        pedido.nome(), pedido.minEscolhas(), pedido.maxEscolhas())));
    }

    /**
     * O nome e o acréscimo da opção. A disponibilidade não muda: quem a marca é a rota dela.
     */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "O produto, com a opção corrigida"),
            @ApiResponse(responseCode = "400", description = "Corpo malformado, ou, com o produto publicado, a recusa da publicação recobrada (C2); ou identificador malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem ALTERAR_PRODUTO, loja inexistente ou merchant indisponível — a mesma recusa", content = @Content),
            @ApiResponse(responseCode = "404", description = "O produto não existe nesta loja (ADR-056), ou o grupo e a opção não existem neste produto (ADR-063 §4)", content = @Content)
    })
    @PutMapping(path = "/produtos/{produtoId}/grupos/{grupoId}/opcoes/{opcaoId}",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Corrige uma opção",
            description = "Exige ALTERAR_PRODUTO. Substitui o nome e o acréscimo; a disponibilidade fica. É o que muda o preço de um tamanho sem mexer nos outros.")
    public ProdutoResponse corrigirOpcao(
            @PathVariable UUID estabelecimentoId,
            @PathVariable UUID produtoId,
            @PathVariable UUID grupoId,
            @PathVariable UUID opcaoId,
            @Valid @RequestBody CorrecaoDeOpcaoRequest pedido) {

        return ProdutoResponse.de(produtos.corrigirOpcao(
                estabelecimentoId, produtoId, grupoId, opcaoId,
                new CorrigirProduto.CorrecaoDeOpcao(pedido.nome(), Money.de(pedido.acrescimo()))));
    }

    /**
     * O nome da seção. Os produtos apontam para o id dela, e por isso nenhum muda.
     */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "A seção com o nome novo"),
            @ApiResponse(responseCode = "400", description = "Corpo malformado — nome em branco — ou identificador malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem ALTERAR_PRODUTO, loja inexistente ou merchant indisponível — a mesma recusa", content = @Content),
            @ApiResponse(responseCode = "404", description = "A seção não existe nesta loja — inexistente ou de outra loja, a mesma resposta (ADR-056)", content = @Content)
    })
    @PutMapping(path = "/categorias/{categoriaId}",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Renomeia uma seção do cardápio",
            description = "Exige ALTERAR_PRODUTO. Muda só o nome; os produtos, a ordem e a ativação ficam.")
    public CategoriaResponse renomearCategoria(
            @PathVariable UUID estabelecimentoId,
            @PathVariable UUID categoriaId,
            @Valid @RequestBody CorrecaoDeCategoriaRequest pedido) {

        return CategoriaResponse.de(
                categorias.renomear(estabelecimentoId, categoriaId, pedido.nome()));
    }
}
