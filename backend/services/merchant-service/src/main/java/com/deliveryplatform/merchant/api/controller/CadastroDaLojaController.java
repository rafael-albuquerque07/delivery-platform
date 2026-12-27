package com.deliveryplatform.merchant.api.controller;

import com.deliveryplatform.merchant.api.dto.DadosDaLojaRequest;
import com.deliveryplatform.merchant.api.dto.DadosDaLojaResponse;
import com.deliveryplatform.merchant.api.dto.DocumentoRequest;
import com.deliveryplatform.merchant.api.dto.DocumentoResponse;
import com.deliveryplatform.merchant.api.dto.FusoHorarioRequest;
import com.deliveryplatform.merchant.api.dto.FusoHorarioResponse;
import com.deliveryplatform.merchant.api.dto.ModalidadesRequest;
import com.deliveryplatform.merchant.api.dto.ModalidadesResponse;
import com.deliveryplatform.merchant.api.dto.PoliticaDeTrocoDaLojaRequest;
import com.deliveryplatform.merchant.api.dto.PoliticaDeTrocoResponse;
import com.deliveryplatform.merchant.api.seguranca.SujeitoDoToken;
import com.deliveryplatform.merchant.application.port.in.ConsultarCadastroDaLoja;
import com.deliveryplatform.merchant.application.port.in.ConsultarOperacao;
import com.deliveryplatform.merchant.application.port.in.CorrigirDadosDaLoja;
import com.deliveryplatform.merchant.application.port.in.CorrigirDocumento;
import com.deliveryplatform.merchant.application.port.in.DefinirFusoHorario;
import com.deliveryplatform.merchant.application.port.in.DefinirModalidades;
import com.deliveryplatform.merchant.application.port.in.DefinirPoliticaDeTroco;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * A correção do que o cadastro da loja gravou (ADR-092), em cinco sub-recursos de {@code /settings}: os
 * dados, o documento, o fuso, as modalidades e o troco. Cada um se lê e se substitui inteiro, sob
 * {@code CONFIGURAR_LOJA}, como os quatro do {@code ConfiguracaoDaLojaController}.
 *
 * <p><b>O documento pede também o papel de administrador</b>, e é o único. O {@code estabelecimentoId}
 * da URL autoriza: o caso de uso o confronta com o vínculo do {@code sub} antes de buscar a loja
 * (invariante 9).
 */
@RestController
@RequestMapping("/api/v1/merchants/{estabelecimentoId}/settings")
public class CadastroDaLojaController {

    private final ConsultarCadastroDaLoja cadastro;
    private final ConsultarOperacao operacoes;
    private final CorrigirDadosDaLoja dados;
    private final CorrigirDocumento documentos;
    private final DefinirFusoHorario fusos;
    private final DefinirModalidades modalidades;
    private final DefinirPoliticaDeTroco trocos;

    public CadastroDaLojaController(ConsultarCadastroDaLoja cadastro, ConsultarOperacao operacoes,
                                    CorrigirDadosDaLoja dados, CorrigirDocumento documentos,
                                    DefinirFusoHorario fusos, DefinirModalidades modalidades,
                                    DefinirPoliticaDeTroco trocos) {
        this.cadastro = cadastro;
        this.operacoes = operacoes;
        this.dados = dados;
        this.documentos = documentos;
        this.fusos = fusos;
        this.modalidades = modalidades;
        this.trocos = trocos;
    }

    /** O nome, o telefone, o endereço e o bairro como estão gravados. */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "O nome, o telefone, o endereço e o bairro gravados"),
            @ApiResponse(responseCode = "400", description = "Identificador da loja malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem CONFIGURAR_LOJA ou loja inexistente — a mesma recusa", content = @Content)
    })
    @GetMapping(path = "/dados-da-loja", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Lê os dados da loja",
            description = "Exige CONFIGURAR_LOJA. O documento e o fuso têm leitura própria.")
    public DadosDaLojaResponse lerDadosDaLoja(
            @PathVariable UUID estabelecimentoId, @AuthenticationPrincipal Jwt token) {
        return DadosDaLojaResponse.de(
                cadastro.daLoja(estabelecimentoId, SujeitoDoToken.de(token)).getIdentificacao());
    }

    /** Substitui os quatro. O nome novo aparece na lista de lojas na leitura seguinte. */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Os dados como ficaram gravados"),
            @ApiResponse(responseCode = "400", description = "Corpo malformado, campo em branco ou longo demais, identificador da loja malformado, ou telefone que não é telefone", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem CONFIGURAR_LOJA ou loja inexistente — a mesma recusa", content = @Content)
    })
    @PutMapping(path = "/dados-da-loja", consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Corrige os dados da loja",
            description = "Exige CONFIGURAR_LOJA. Substitui os quatro.")
    public DadosDaLojaResponse corrigirDadosDaLoja(
            @PathVariable UUID estabelecimentoId,
            @AuthenticationPrincipal Jwt token,
            @Valid @RequestBody DadosDaLojaRequest pedido) {
        return DadosDaLojaResponse.de(dados.corrigir(
                estabelecimentoId, SujeitoDoToken.de(token), pedido.paraComando()));
    }

    /** O documento e o histórico dele — só para administrador. */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "O documento em vigor, e as trocas"),
            @ApiResponse(responseCode = "400", description = "Identificador da loja malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem CONFIGURAR_LOJA, sem ser administrador ou loja inexistente — a mesma recusa", content = @Content)
    })
    @GetMapping(path = "/documento", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Lê o documento da loja e o histórico dele",
            description = "Exige CONFIGURAR_LOJA e o papel de administrador.")
    public DocumentoResponse lerDocumento(
            @PathVariable UUID estabelecimentoId, @AuthenticationPrincipal Jwt token) {
        return DocumentoResponse.de(
                documentos.daLoja(estabelecimentoId, SujeitoDoToken.de(token)));
    }

    /** Troca o documento, e grava o que saiu no histórico (ADR-029 §3). Só administrador. */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "O documento como ficou gravado, e as trocas"),
            @ApiResponse(responseCode = "400", description = "Corpo malformado, identificador da loja malformado, ou documento que não tem 11 nem 14 dígitos", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem CONFIGURAR_LOJA, sem ser administrador ou loja inexistente — a mesma recusa", content = @Content)
    })
    @PutMapping(path = "/documento", consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Corrige o documento da loja",
            description = "Exige CONFIGURAR_LOJA e o papel de administrador. A troca fica no histórico, com quem e quando; o mesmo documento não é troca.")
    public DocumentoResponse corrigirDocumento(
            @PathVariable UUID estabelecimentoId,
            @AuthenticationPrincipal Jwt token,
            @Valid @RequestBody DocumentoRequest pedido) {
        return DocumentoResponse.de(documentos.corrigir(
                estabelecimentoId, SujeitoDoToken.de(token), pedido.documento()));
    }

    /** O fuso como está gravado. */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "O fuso gravado"),
            @ApiResponse(responseCode = "400", description = "Identificador da loja malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem CONFIGURAR_LOJA ou loja inexistente — a mesma recusa", content = @Content)
    })
    @GetMapping(path = "/fuso-horario", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Lê o fuso horário da loja",
            description = "Exige CONFIGURAR_LOJA.")
    public FusoHorarioResponse lerFusoHorario(
            @PathVariable UUID estabelecimentoId, @AuthenticationPrincipal Jwt token) {
        return FusoHorarioResponse.de(
                cadastro.daLoja(estabelecimentoId, SujeitoDoToken.de(token))
                        .getIdentificacao().fusoHorario());
    }

    /**
     * Troca o fuso, só com a loja fora do horário (ADR-025, ADR-092). A pausa não conta como fechada:
     * ela acontece dentro do expediente.
     */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "O fuso como ficou gravado"),
            @ApiResponse(responseCode = "400", description = "Corpo malformado, identificador da loja malformado, ou fuso fora do conjunto brasileiro (M16)", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem CONFIGURAR_LOJA ou loja inexistente — a mesma recusa", content = @Content),
            @ApiResponse(responseCode = "409", description = "A loja está no horário de funcionamento", content = @Content)
    })
    @PutMapping(path = "/fuso-horario", consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Define o fuso horário da loja",
            description = "Exige CONFIGURAR_LOJA, e a loja fora do horário de funcionamento. O mesmo fuso não é troca, e passa a qualquer hora.")
    public FusoHorarioResponse definirFusoHorario(
            @PathVariable UUID estabelecimentoId,
            @AuthenticationPrincipal Jwt token,
            @Valid @RequestBody FusoHorarioRequest pedido) {
        return FusoHorarioResponse.de(fusos.definir(
                estabelecimentoId, SujeitoDoToken.de(token), pedido.fusoHorario()));
    }

    /** O tipo de operação e a matriz de modalidades e formas de pagar. */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "O tipo de operação, e as formas de pagar por modalidade"),
            @ApiResponse(responseCode = "400", description = "Identificador da loja malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem CONFIGURAR_LOJA ou loja inexistente — a mesma recusa", content = @Content)
    })
    @GetMapping(path = "/modalidades", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Lê o tipo de operação e as modalidades da loja",
            description = "Exige CONFIGURAR_LOJA.")
    public ModalidadesResponse lerModalidades(
            @PathVariable UUID estabelecimentoId, @AuthenticationPrincipal Jwt token) {
        return ModalidadesResponse.de(operacoes.daLoja(estabelecimentoId, SujeitoDoToken.de(token)));
    }

    /**
     * Substitui o tipo e a matriz inteira. O pedido mínimo e o desconto de retirada acompanham: quem
     * mostra os dois precisa relê-los depois daqui.
     */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "O tipo e a matriz como ficaram gravados"),
            @ApiResponse(responseCode = "400", description = "Corpo malformado, valor desconhecido, identificador da loja malformado, ou matriz que o domínio recusa — nenhuma modalidade, ou modalidade sem forma de pagar (M12)", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem CONFIGURAR_LOJA ou loja inexistente — a mesma recusa", content = @Content)
    })
    @PutMapping(path = "/modalidades", consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Define o tipo de operação e as modalidades da loja",
            description = "Exige CONFIGURAR_LOJA. Substitui a matriz inteira. A modalidade que sai leva o pedido mínimo junto; a que entra começa sem mínimo; e sem RETIRADA o desconto de retirada volta a zero.")
    public ModalidadesResponse definirModalidades(
            @PathVariable UUID estabelecimentoId,
            @AuthenticationPrincipal Jwt token,
            @Valid @RequestBody ModalidadesRequest pedido) {
        return ModalidadesResponse.de(modalidades.definir(estabelecimentoId, SujeitoDoToken.de(token),
                pedido.tipoDeOperacao(), pedido.metodosPorModalidade()));
    }

    /** A política de troco como está gravada. */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "A política gravada"),
            @ApiResponse(responseCode = "400", description = "Identificador da loja malformado", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem CONFIGURAR_LOJA ou loja inexistente — a mesma recusa", content = @Content)
    })
    @GetMapping(path = "/troco", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Lê a política de troco da loja",
            description = "Exige CONFIGURAR_LOJA.")
    public PoliticaDeTrocoResponse lerPoliticaDeTroco(
            @PathVariable UUID estabelecimentoId, @AuthenticationPrincipal Jwt token) {
        return PoliticaDeTrocoResponse.de(
                cadastro.daLoja(estabelecimentoId, SujeitoDoToken.de(token)).getPoliticaDeTroco());
    }

    /** Substitui a política de troco. O pedido já fechado guarda o dele. */
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "A política como ficou gravada"),
            @ApiResponse(responseCode = "400", description = "Corpo malformado, identificador da loja malformado, ou fundo negativo", content = @Content),
            @ApiResponse(responseCode = "401", description = "Sem token, ou token inválido", content = @Content),
            @ApiResponse(responseCode = "403", description = "Sem vínculo, sem CONFIGURAR_LOJA ou loja inexistente — a mesma recusa", content = @Content)
    })
    @PutMapping(path = "/troco", consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Define a política de troco da loja",
            description = "Exige CONFIGURAR_LOJA. Substitui os dois campos.")
    public PoliticaDeTrocoResponse definirPoliticaDeTroco(
            @PathVariable UUID estabelecimentoId,
            @AuthenticationPrincipal Jwt token,
            @Valid @RequestBody PoliticaDeTrocoDaLojaRequest pedido) {
        return PoliticaDeTrocoResponse.de(trocos.definir(estabelecimentoId, SujeitoDoToken.de(token),
                pedido.fundoMaximoDeTroco(), pedido.aceitaPedidoSemTrocoDisponivel()));
    }
}
