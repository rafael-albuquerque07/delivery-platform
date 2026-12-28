package com.deliveryplatform.catalog.api.controller;

import com.deliveryplatform.catalog.api.dto.CategoriaResponse;
import com.deliveryplatform.catalog.api.dto.MeioAMeioDaSecaoRequest;
import com.deliveryplatform.catalog.api.dto.MeioAMeioDoProdutoRequest;
import com.deliveryplatform.catalog.api.dto.ProdutoResponse;
import com.deliveryplatform.catalog.api.dto.SaboresQueCombinamResponse;
import com.deliveryplatform.catalog.application.port.in.ConsultarMeioAMeio;
import com.deliveryplatform.catalog.application.port.in.DefinirMeioAMeio;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * O meio a meio (ADR-094): a seção liga, com a regra de preço, e o produto é a exceção. Quem o vende é a
 * cotação, em {@code outrosSabores}.
 *
 * <p><b>Sem 409 declarado</b> nos dois {@code PUT}, como na correção do cardápio (ADR-093): a gravação
 * concorrente ainda pode dar o do {@code @Version} (ADR-052).
 */
@RestController
@RequestMapping("/api/v1/merchants/{estabelecimentoId}/catalog")
public class MeioAMeioController {

    private final DefinirMeioAMeio meioAMeio;
    private final ConsultarMeioAMeio consulta;

    public MeioAMeioController(DefinirMeioAMeio meioAMeio, ConsultarMeioAMeio consulta) {
        this.meioAMeio = meioAMeio;
        this.consulta = consulta;
    }

    /**
     * Quais pizzas da seção combinam entre si. Um conjunto só é a seção em ordem; dois ou mais dizem que o
     * tamanho está escrito de jeitos diferentes, ou que uma pizza tem um tamanho que a outra não tem.
     */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Os conjuntos, na ordem do cardápio; vazia é a seção sem produto no cardápio que entre na mistura"),
            @ApiResponse(responseCode = "400", description = "Identificador malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem VER_PRODUTO, loja inexistente ou merchant indisponível — a mesma recusa", content = @Content),
            @ApiResponse(responseCode = "404", description = "A seção não existe nesta loja — inexistente ou de outra loja, a mesma resposta (ADR-056)", content = @Content)
    })
    @GetMapping(path = "/categorias/{categoriaId}/meio-a-meio", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Diz quais sabores de uma seção combinam",
            description = "Exige VER_PRODUTO. Só os produtos no cardápio que não foram tirados da mistura. Responde com o meio a meio ligado ou desligado.")
    public List<SaboresQueCombinamResponse> combinam(
            @PathVariable UUID estabelecimentoId,
            @PathVariable UUID categoriaId) {

        return consulta.daSecao(estabelecimentoId, categoriaId).stream()
                .map(SaboresQueCombinamResponse::de).toList();
    }

    /** Liga ou desliga na seção, com a regra de preço. */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "A seção, com a regra que vale; nula quando desligada"),
            @ApiResponse(responseCode = "400", description = "Corpo malformado, regra desconhecida, ou identificador malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem ALTERAR_PRODUTO, loja inexistente ou merchant indisponível — a mesma recusa", content = @Content),
            @ApiResponse(responseCode = "404", description = "A seção não existe nesta loja — inexistente ou de outra loja, a mesma resposta (ADR-056)", content = @Content)
    })
    @PutMapping(path = "/categorias/{categoriaId}/meio-a-meio",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Liga ou desliga o meio a meio de uma seção",
            description = "Exige ALTERAR_PRODUTO. Ligado sem regra, vale a MEDIA. As pizzas da seção combinam entre si, menos as que o lojista tirar; seções diferentes não combinam.")
    public CategoriaResponse naSecao(
            @PathVariable UUID estabelecimentoId,
            @PathVariable UUID categoriaId,
            @Valid @RequestBody MeioAMeioDaSecaoRequest pedido) {

        return CategoriaResponse.de(meioAMeio.naSecao(
                estabelecimentoId, categoriaId, pedido.aceita(), pedido.regra()));
    }

    /** A exceção de um sabor. */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "O produto"),
            @ApiResponse(responseCode = "400", description = "Corpo ou identificador malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem ALTERAR_PRODUTO, loja inexistente ou merchant indisponível — a mesma recusa", content = @Content),
            @ApiResponse(responseCode = "404", description = "O produto não existe nesta loja — inexistente ou de outra loja, a mesma resposta (ADR-056)", content = @Content)
    })
    @PutMapping(path = "/produtos/{produtoId}/meio-a-meio",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Tira ou devolve um sabor ao meio a meio da seção",
            description = "Exige ALTERAR_PRODUTO. É a exceção: sozinho não liga o meio a meio, que é da seção.")
    public ProdutoResponse noProduto(
            @PathVariable UUID estabelecimentoId,
            @PathVariable UUID produtoId,
            @Valid @RequestBody MeioAMeioDoProdutoRequest pedido) {

        return ProdutoResponse.de(meioAMeio.noProduto(
                estabelecimentoId, produtoId, pedido.aceita()));
    }
}
