package com.deliveryplatform.merchant.unit;

import com.deliveryplatform.merchant.domain.exception.FusoComALojaNoHorario;
import com.deliveryplatform.merchant.domain.model.Disponibilidade;
import com.deliveryplatform.merchant.domain.model.Documento;
import com.deliveryplatform.merchant.domain.model.Estabelecimento;
import com.deliveryplatform.merchant.domain.model.FusoHorario;
import com.deliveryplatform.merchant.domain.model.MetodoPagamento;
import com.deliveryplatform.merchant.domain.model.Modalidade;
import com.deliveryplatform.merchant.domain.model.Pausa;
import com.deliveryplatform.merchant.domain.model.PoliticaDeTroco;
import com.deliveryplatform.merchant.domain.model.Telefone;
import com.deliveryplatform.merchant.domain.model.TipoDeOperacao;
import com.deliveryplatform.merchant.support.LojaDeTeste;
import com.deliveryplatform.valuetypes.Money;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * A correção do cadastro no domínio (ADR-092). A pizzaria do {@code LojaDeTeste} abre terça,
 * 18:00–02:00, e tem mínimo de 25 na entrega, zero na retirada, e desconto de retirada de 5.
 */
class CorrecaoDoCadastroTest {

    private static final FusoHorario MANAUS = FusoHorario.de("America/Manaus");
    private static final Instant TERCA_AS_20H = LojaDeTeste.emSaoPaulo("2026-09-15T20:00:00");
    private static final Instant TERCA_AS_10H = LojaDeTeste.emSaoPaulo("2026-09-15T10:00:00");

    @Test
    @DisplayName("corrige os quatro dados, e o documento, o fuso e o resto da loja ficam")
    void corrige_os_dados() {
        Estabelecimento antes = LojaDeTeste.pizzaria();

        Estabelecimento depois = antes.comDados(
                "Pizzaria da Marli e do Zé", Telefone.de("(81) 98765-4321"), "Rua Nova, 7", "Pina");

        assertThat(depois.getId()).isEqualTo(antes.getId());
        assertThat(depois.getIdentificacao().nome()).isEqualTo("Pizzaria da Marli e do Zé");
        assertThat(depois.getIdentificacao().telefone().numero()).isEqualTo("+5581987654321");
        assertThat(depois.getIdentificacao().enderecoTextual()).isEqualTo("Rua Nova, 7");
        assertThat(depois.getIdentificacao().bairro()).isEqualTo("Pina");
        assertThat(depois.getIdentificacao().documento()).isEqualTo(antes.getIdentificacao().documento());
        assertThat(depois.getIdentificacao().fusoHorario()).isEqualTo(antes.getIdentificacao().fusoHorario());
        assertThat(depois.getOperacao()).isEqualTo(antes.getOperacao());
        assertThat(depois.getAreasDeEntrega()).isEqualTo(antes.getAreasDeEntrega());
    }

    @Test
    @DisplayName("nome em branco é recusado, como no cadastro")
    void nome_em_branco() {
        assertThatThrownBy(() -> LojaDeTeste.pizzaria().comDados(
                "  ", LojaDeTeste.telefone(), "Rua Nova, 7", "Pina"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    @DisplayName("troca o documento, e só ele")
    void troca_o_documento() {
        Estabelecimento depois = LojaDeTeste.pizzaria().comDocumento(new Documento("123.456.789-09"));

        assertThat(depois.getIdentificacao().documento().numero()).isEqualTo("12345678909");
        assertThat(depois.getIdentificacao().nome()).isEqualTo("Pizzaria da Marli");
    }

    // ── o fuso ──────────────────────────────────────────────────────────────

    @Test
    @DisplayName("fuso: fora do horário troca")
    void fuso_com_a_loja_fechada() {
        assertThat(LojaDeTeste.pizzaria().comFusoHorario(MANAUS, TERCA_AS_10H)
                .getIdentificacao().fusoHorario()).isEqualTo(MANAUS);
    }

    @Test
    @DisplayName("fuso: dentro do horário é recusado")
    void fuso_com_a_loja_aberta() {
        assertThatThrownBy(() -> LojaDeTeste.pizzaria().comFusoHorario(MANAUS, TERCA_AS_20H))
                .isInstanceOf(FusoComALojaNoHorario.class);
    }

    @Test
    @DisplayName("fuso: pausada no meio do expediente não é fechada — é recusado")
    void fuso_com_a_loja_pausada() {
        Estabelecimento pausada = Estabelecimento.novo(
                LojaDeTeste.identificacao(FusoHorario.PADRAO), LojaDeTeste.operacao(), LojaDeTeste.troco(),
                new Disponibilidade(LojaDeTeste.disponibilidade().horarioDeFuncionamento(),
                        new Pausa(true, null, "a cozinha atolou")),
                LojaDeTeste.areas());
        assertThat(pausada.estaAberta(TERCA_AS_20H)).as("o controle: pausada não está aberta").isFalse();

        assertThatThrownBy(() -> pausada.comFusoHorario(MANAUS, TERCA_AS_20H))
                .isInstanceOf(FusoComALojaNoHorario.class);
    }

    @Test
    @DisplayName("fuso: loja sem horário troca a qualquer hora, e o mesmo fuso passa com ela aberta")
    void fuso_sem_horario_e_fuso_igual() {
        assertThat(LojaDeTeste.semHorario().comFusoHorario(MANAUS, TERCA_AS_20H)
                .getIdentificacao().fusoHorario()).isEqualTo(MANAUS);
        assertThat(LojaDeTeste.pizzaria().comFusoHorario(FusoHorario.PADRAO, TERCA_AS_20H)
                .getIdentificacao().fusoHorario()).isEqualTo(FusoHorario.PADRAO);
    }

    // ── as modalidades ──────────────────────────────────────────────────────

    @Test
    @DisplayName("troca as formas de pagar: os mínimos e o desconto das modalidades que ficam não mudam")
    void troca_as_formas_de_pagar() {
        Estabelecimento depois = LojaDeTeste.pizzaria().comModalidades(TipoDeOperacao.MISTA, Map.of(
                Modalidade.ENTREGA, Set.of(MetodoPagamento.PIX),
                Modalidade.RETIRADA, Set.of(MetodoPagamento.DINHEIRO)));

        assertThat(depois.getOperacao().tipoDeOperacao()).isEqualTo(TipoDeOperacao.MISTA);
        assertThat(depois.metodosDe(Modalidade.ENTREGA)).containsExactly(MetodoPagamento.PIX);
        assertThat(depois.pedidoMinimoDe(Modalidade.ENTREGA)).isEqualTo(Money.de("25.00"));
        assertThat(depois.getOperacao().descontoDeRetirada()).isEqualTo(Money.de("5.00"));
    }

    @Test
    @DisplayName("sem retirada: o mínimo dela sai junto (M17), e o desconto de retirada volta a zero")
    void tira_a_retirada() {
        Estabelecimento depois = LojaDeTeste.pizzaria().comModalidades(TipoDeOperacao.PRODUCAO,
                Map.of(Modalidade.ENTREGA, Set.of(MetodoPagamento.PIX)));

        assertThat(depois.getOperacao().pedidoMinimoPorModalidade()).containsOnlyKeys(Modalidade.ENTREGA);
        assertThat(depois.getOperacao().descontoDeRetirada()).isEqualTo(Money.ZERO);
    }

    @Test
    @DisplayName("a modalidade que entra começa sem mínimo, e a que já estava mantém o dela")
    void devolve_a_retirada() {
        Estabelecimento soEntrega = LojaDeTeste.pizzaria().comModalidades(TipoDeOperacao.PRODUCAO,
                Map.of(Modalidade.ENTREGA, Set.of(MetodoPagamento.PIX)));

        Estabelecimento depois = soEntrega.comModalidades(TipoDeOperacao.PRODUCAO, Map.of(
                Modalidade.ENTREGA, Set.of(MetodoPagamento.PIX),
                Modalidade.RETIRADA, Set.of(MetodoPagamento.PIX)));

        assertThat(depois.pedidoMinimoDe(Modalidade.RETIRADA)).isEqualTo(Money.ZERO);
        assertThat(depois.pedidoMinimoDe(Modalidade.ENTREGA)).isEqualTo(Money.de("25.00"));
        assertThat(depois.getOperacao().descontoDeRetirada()).as("não ressuscita").isEqualTo(Money.ZERO);
    }

    @Test
    @DisplayName("nenhuma modalidade, ou modalidade sem forma de pagar, é recusada (M12)")
    void m12() {
        assertThatThrownBy(() -> LojaDeTeste.pizzaria().comModalidades(TipoDeOperacao.PRODUCAO, Map.of()))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("M12");
        assertThatThrownBy(() -> LojaDeTeste.pizzaria().comModalidades(TipoDeOperacao.PRODUCAO,
                Map.of(Modalidade.ENTREGA, Set.of())))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("M12");
    }

    @Test
    @DisplayName("troca a política de troco inteira")
    void troca_o_troco() {
        PoliticaDeTroco nova = new PoliticaDeTroco(Money.de("80.00"), true);

        assertThat(LojaDeTeste.pizzaria().comPoliticaDeTroco(nova).getPoliticaDeTroco()).isEqualTo(nova);
    }
}
