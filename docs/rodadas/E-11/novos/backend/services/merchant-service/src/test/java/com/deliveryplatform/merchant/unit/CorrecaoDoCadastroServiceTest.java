package com.deliveryplatform.merchant.unit;

import com.deliveryplatform.merchant.application.exception.AcessoNegado;
import com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado;
import com.deliveryplatform.merchant.application.port.in.CorrigirDadosDaLoja.DadosPedidos;
import com.deliveryplatform.merchant.application.port.out.EstabelecimentoRepositorio;
import com.deliveryplatform.merchant.application.port.out.MembroRepositorio;
import com.deliveryplatform.merchant.application.port.out.TrocaDeDocumentoRepositorio;
import com.deliveryplatform.merchant.application.usecase.ConsultarCadastroDaLojaService;
import com.deliveryplatform.merchant.application.usecase.CorrigirDadosDaLojaService;
import com.deliveryplatform.merchant.application.usecase.CorrigirDocumentoService;
import com.deliveryplatform.merchant.application.usecase.DefinirFusoHorarioService;
import com.deliveryplatform.merchant.application.usecase.DefinirModalidadesService;
import com.deliveryplatform.merchant.application.usecase.DefinirPoliticaDeTrocoService;
import com.deliveryplatform.merchant.domain.model.Estabelecimento;
import com.deliveryplatform.merchant.domain.model.EstadoDoMembro;
import com.deliveryplatform.merchant.domain.model.Membro;
import com.deliveryplatform.merchant.domain.model.Papel;
import com.deliveryplatform.merchant.domain.model.Permissao;
import com.deliveryplatform.merchant.domain.model.TipoDeOperacao;
import com.deliveryplatform.merchant.domain.model.TrocaDeDocumento;
import com.deliveryplatform.merchant.support.EquipeDeTeste;
import com.deliveryplatform.merchant.support.LojaDeTeste;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/**
 * Os casos de uso da E-11 (ADR-092): autorizam antes de buscar, e o documento pede também o papel de
 * administrador e deixa histórico.
 */
@ExtendWith(MockitoExtension.class)
class CorrecaoDoCadastroServiceTest {

    private static final UUID LOJA = UUID.randomUUID();
    private static final UUID AUTOR = UUID.randomUUID();
    private static final Instant AGORA = Instant.parse("2026-12-27T15:00:00Z");
    private static final Clock RELOGIO = Clock.fixed(AGORA, ZoneOffset.UTC);
    private static final DadosPedidos DADOS =
            new DadosPedidos("Loja", "(81) 98765-4321", "Rua Nova, 7", "Pina");

    @Mock MembroRepositorio membros;
    @Mock EstabelecimentoRepositorio estabelecimentos;
    @Mock TrocaDeDocumentoRepositorio trocas;

    private CorrigirDocumentoService documentos() {
        return new CorrigirDocumentoService(membros, estabelecimentos, trocas, RELOGIO);
    }

    private void oAutorE(Papel papel, Permissao permissao) {
        when(membros.buscarPorUsuarioELoja(AUTOR, LOJA)).thenReturn(Optional.of(Membro.reconstituir(
                UUID.randomUUID(), AUTOR, LOJA, papel, EnumSet.of(permissao), EstadoDoMembro.ATIVO,
                EquipeDeTeste.AGORA, EquipeDeTeste.AGORA)));
    }

    /** Todas as entradas da rodada, para as recusas que valem para todas. */
    private List<ThrowingCallable> todas() {
        return List.of(
                () -> new ConsultarCadastroDaLojaService(membros, estabelecimentos).daLoja(LOJA, AUTOR),
                () -> new CorrigirDadosDaLojaService(membros, estabelecimentos).corrigir(LOJA, AUTOR, DADOS),
                () -> documentos().daLoja(LOJA, AUTOR),
                () -> documentos().corrigir(LOJA, AUTOR, "123.456.789-09"),
                () -> new DefinirFusoHorarioService(membros, estabelecimentos, RELOGIO)
                        .definir(LOJA, AUTOR, "America/Recife"),
                () -> new DefinirModalidadesService(membros, estabelecimentos)
                        .definir(LOJA, AUTOR, TipoDeOperacao.MISTA, Map.of()),
                () -> new DefinirPoliticaDeTrocoService(membros, estabelecimentos)
                        .definir(LOJA, AUTOR, BigDecimal.TEN, true));
    }

    @Test
    @DisplayName("sem vínculo é AcessoNegado, e a loja nem é buscada — nas sete")
    void autoriza_antes_de_buscar() {
        when(membros.buscarPorUsuarioELoja(AUTOR, LOJA)).thenReturn(Optional.empty());

        todas().forEach(chamada -> assertThatThrownBy(chamada).isInstanceOf(AcessoNegado.class));
        verifyNoInteractions(estabelecimentos, trocas);
    }

    @Test
    @DisplayName("exige CONFIGURAR_LOJA, e o papel não a substitui: administrador sem ela é recusado — nas sete")
    void exige_configurar_loja() {
        oAutorE(Papel.ADMINISTRADOR, Permissao.GERENCIAR_EQUIPE);

        todas().forEach(chamada -> assertThatThrownBy(chamada).isInstanceOf(AcessoNegado.class));
        verifyNoInteractions(estabelecimentos, trocas);
    }

    @Test
    @DisplayName("documento: colaborador com CONFIGURAR_LOJA não lê nem troca")
    void o_documento_e_do_administrador() {
        oAutorE(Papel.COLABORADOR, Permissao.CONFIGURAR_LOJA);

        assertThatThrownBy(() -> documentos().daLoja(LOJA, AUTOR)).isInstanceOf(AcessoNegado.class);
        assertThatThrownBy(() -> documentos().corrigir(LOJA, AUTOR, "123.456.789-09"))
                .isInstanceOf(AcessoNegado.class);
        verifyNoInteractions(estabelecimentos, trocas);
    }

    @Test
    @DisplayName("documento: grava o novo, e no histórico o que saiu, quem e quando")
    void troca_o_documento_com_historico() {
        Estabelecimento pizzaria = LojaDeTeste.pizzaria();
        oAutorE(Papel.ADMINISTRADOR, Permissao.CONFIGURAR_LOJA);
        when(estabelecimentos.buscarParaAlterar(LOJA)).thenReturn(Optional.of(pizzaria));
        when(estabelecimentos.salvar(any())).thenAnswer(chamada -> chamada.getArgument(0));

        var depois = documentos().corrigir(LOJA, AUTOR, "123.456.789-09");

        assertThat(depois.documento().numero()).isEqualTo("12345678909");
        ArgumentCaptor<TrocaDeDocumento> gravada = ArgumentCaptor.forClass(TrocaDeDocumento.class);
        InOrder ordem = inOrder(estabelecimentos, trocas);
        ordem.verify(estabelecimentos).salvar(any());
        ordem.verify(trocas).registrar(gravada.capture());
        assertThat(gravada.getValue().documentoAnterior()).isEqualTo(LojaDeTeste.documento());
        assertThat(gravada.getValue().trocadoPor()).isEqualTo(AUTOR);
        assertThat(gravada.getValue().trocadoEm()).isEqualTo(AGORA);
        assertThat(gravada.getValue().estabelecimentoId()).isEqualTo(LOJA);
    }

    @Test
    @DisplayName("documento: o mesmo, com outra máscara, não é troca — nada gravado, nada no histórico")
    void o_mesmo_documento_nao_e_troca() {
        oAutorE(Papel.ADMINISTRADOR, Permissao.CONFIGURAR_LOJA);
        when(estabelecimentos.buscarParaAlterar(LOJA)).thenReturn(Optional.of(LojaDeTeste.pizzaria()));

        documentos().corrigir(LOJA, AUTOR, "12345678000195");

        verify(estabelecimentos, never()).salvar(any());
        verify(trocas, never()).registrar(any());
    }

    @Test
    @DisplayName("documento inválido: recusado com o motivo, e nada gravado")
    void documento_invalido() {
        oAutorE(Papel.ADMINISTRADOR, Permissao.CONFIGURAR_LOJA);
        when(estabelecimentos.buscarParaAlterar(LOJA)).thenReturn(Optional.of(LojaDeTeste.pizzaria()));

        assertThatThrownBy(() -> documentos().corrigir(LOJA, AUTOR, "123"))
                .isInstanceOf(CadastroDeLojaRecusado.class)
                .satisfies(e -> assertThat(((CadastroDeLojaRecusado) e).motivo())
                        .isEqualTo(CadastroDeLojaRecusado.Motivo.DOCUMENTO));
        verify(estabelecimentos, never()).salvar(any());
        verify(trocas, never()).registrar(any());
    }
}
