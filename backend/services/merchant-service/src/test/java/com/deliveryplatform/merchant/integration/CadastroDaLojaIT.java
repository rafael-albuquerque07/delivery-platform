package com.deliveryplatform.merchant.integration;

import com.deliveryplatform.merchant.application.port.out.EstabelecimentoRepositorio;
import com.deliveryplatform.merchant.application.port.out.MembroRepositorio;
import com.deliveryplatform.merchant.domain.model.Disponibilidade;
import com.deliveryplatform.merchant.domain.model.Estabelecimento;
import com.deliveryplatform.merchant.domain.model.Faixa;
import com.deliveryplatform.merchant.domain.model.FusoHorario;
import com.deliveryplatform.merchant.domain.model.Identificacao;
import com.deliveryplatform.merchant.domain.model.Membro;
import com.deliveryplatform.merchant.domain.model.MetodoPagamento;
import com.deliveryplatform.merchant.domain.model.Modalidade;
import com.deliveryplatform.merchant.domain.model.Operacao;
import com.deliveryplatform.merchant.domain.model.Pausa;
import com.deliveryplatform.merchant.domain.model.Permissao;
import com.deliveryplatform.merchant.domain.model.TipoDeOperacao;
import com.deliveryplatform.merchant.support.EquipeDeTeste;
import com.deliveryplatform.merchant.support.IdentityDeMentira;
import com.deliveryplatform.merchant.support.Infraestrutura;
import com.deliveryplatform.merchant.support.LojaDeTeste;
import com.deliveryplatform.valuetypes.Money;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.client.RestTestClient;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * A correção do cadastro da loja (ADR-092, critério 1.2i), de ponta a ponta no {@code merchant}: os cinco
 * sub-recursos, com a gravação pelo repositório de verdade, as recusas com a frase do tratador, e a
 * autorização.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {
        "delivery.outbox.habilitado=false",
        "delivery.expediente.varredura-habilitada=false"})
class CadastroDaLojaIT extends Infraestrutura {

    private static final IdentityDeMentira IDENTITY = IdentityDeMentira.subir();

    static final String DADOS_DA_LOJA = "/api/v1/merchants/%s/settings/dados-da-loja";
    static final String DOCUMENTO = "/api/v1/merchants/%s/settings/documento";
    static final String FUSO = "/api/v1/merchants/%s/settings/fuso-horario";
    static final String MODALIDADES = "/api/v1/merchants/%s/settings/modalidades";
    static final String TROCO = "/api/v1/merchants/%s/settings/troco";

    /** Um corpo válido para cada sub-recurso, usado também pelo {@code ContratoDeErrosIT}. */
    static final Map<String, String> CORPOS = Map.of(
            DADOS_DA_LOJA, """
                    {"nome":"Cantina do Zé","telefone":"(81) 98765-4321",
                     "enderecoTextual":"Rua Nova, 7","bairro":"Pina"}""",
            DOCUMENTO, """
                    {"documento":"123.456.789-09"}""",
            FUSO, """
                    {"fusoHorario":"America/Recife"}""",
            MODALIDADES, """
                    {"tipoDeOperacao":"MISTA","metodosPorModalidade":{"ENTREGA":["PIX"]}}""",
            TROCO, """
                    {"fundoMaximoDeTroco":80.00,"aceitaPedidoSemTrocoDisponivel":true}""");

    @DynamicPropertySource
    static void apontarParaOIdentityDeMentira(DynamicPropertyRegistry registry) {
        registry.add("spring.security.oauth2.resourceserver.jwt.jwk-set-uri", IDENTITY::jwksUri);
        registry.add("delivery.jwt.issuer", () -> IdentityDeMentira.EMISSOR);
        registry.add("delivery.jwt.audience", () -> IdentityDeMentira.AUDIENCIA);
    }

    @AfterAll
    static void derrubar() {
        IDENTITY.close();
    }

    @LocalServerPort
    int porta;

    @Autowired MembroRepositorio membros;
    @Autowired EstabelecimentoRepositorio lojas;

    private UUID loja;
    private UUID marli;
    private UUID bia;

    private static Instant agora() {
        return Instant.now().truncatedTo(ChronoUnit.MICROS);
    }

    /** A pizzaria sem horário — nunca está em expediente, e o fuso troca a qualquer hora do relógio. */
    @BeforeEach
    void umaPizzariaSemHorario() {
        loja = lojas.salvar(LojaDeTeste.semHorario()).getId();
        marli = membros.salvar(Membro.fundador(UUID.randomUUID(), loja, agora())).getUsuarioId();
        bia = membros.salvar(Membro.colaborador(
                UUID.randomUUID(), loja, EquipeDeTeste.DA_BIA, agora())).getUsuarioId();
    }

    // ── os dados ────────────────────────────────────────────────────────────

    @Test
    @DisplayName("1 · corrige os quatro dados; o GET lê de volta, e o nome novo está na lista de lojas")
    void corrige_os_dados() {
        put(DADOS_DA_LOJA, loja, marli, CORPOS.get(DADOS_DA_LOJA)).expectStatus().isOk();

        Identificacao gravada = gravada(loja).getIdentificacao();
        assertThat(gravada.nome()).isEqualTo("Cantina do Zé");
        assertThat(gravada.telefone().numero()).isEqualTo("+5581987654321");
        assertThat(gravada.documento()).as("o documento não muda por aqui").isEqualTo(LojaDeTeste.documento());

        Map<?, ?> lido = corpo(get(DADOS_DA_LOJA, loja, marli));
        assertThat(lido.get("nome")).isEqualTo("Cantina do Zé");
        assertThat(lido.get("telefone")).isEqualTo("+5581987654321");
        assertThat(lido.get("enderecoTextual")).isEqualTo("Rua Nova, 7");
        assertThat(lido.get("bairro")).isEqualTo("Pina");
        assertThat(lido.containsKey("documento")).as("o documento tem leitura própria").isFalse();

        String minhas = cliente().get().uri("/api/v1/me/estabelecimentos")
                .header("Authorization", "Bearer " + IDENTITY.tokenDe(marli))
                .exchange().expectStatus().isOk()
                .expectBody(String.class).returnResult().getResponseBody();
        assertThat(minhas).contains("Cantina do Zé").doesNotContain("Pizzaria da Marli");
    }

    @Test
    @DisplayName("2 · telefone que não é telefone e nome longo demais são 400, e nada muda")
    void recusas_dos_dados() {
        ProblemDetail telefone = problema(put(DADOS_DA_LOJA, loja, marli,
                CORPOS.get(DADOS_DA_LOJA).replace("(81) 98765-4321", "não é telefone")), 400);
        assertThat(telefone.getDetail()).isEqualTo("telefone inválido");

        Map<?, ?> longo = put(DADOS_DA_LOJA, loja, marli,
                CORPOS.get(DADOS_DA_LOJA).replace("Cantina do Zé", "z".repeat(121)))
                .expectStatus().isBadRequest()
                .expectBody(Map.class).returnResult().getResponseBody();
        assertThat(longo.get("campos")).isEqualTo(List.of("nome"));

        assertThat(gravada(loja).getIdentificacao().nome()).isEqualTo("Pizzaria da Marli");
    }

    // ── o documento ─────────────────────────────────────────────────────────

    @Test
    @DisplayName("3 · troca o documento duas vezes: o histórico diz o que saiu, quem e quando, do mais novo ao mais antigo")
    void troca_o_documento_com_historico() {
        Map<?, ?> antes = corpo(get(DOCUMENTO, loja, marli));
        assertThat(antes.get("documento")).isEqualTo("12345678000195");
        assertThat((List<?>) antes.get("trocas")).isEmpty();

        put(DOCUMENTO, loja, marli, CORPOS.get(DOCUMENTO)).expectStatus().isOk();
        put(DOCUMENTO, loja, marli, "{\"documento\":\"98.765.432/0001-10\"}").expectStatus().isOk();

        assertThat(gravada(loja).getIdentificacao().documento().numero()).isEqualTo("98765432000110");
        Map<?, ?> depois = corpo(get(DOCUMENTO, loja, marli));
        assertThat(depois.get("documento")).isEqualTo("98765432000110");
        List<?> trocas = (List<?>) depois.get("trocas");
        assertThat(trocas).hasSize(2);
        assertThat(((Map<?, ?>) trocas.get(0)).get("documentoAnterior")).isEqualTo("12345678909");
        assertThat(((Map<?, ?>) trocas.get(1)).get("documentoAnterior")).isEqualTo("12345678000195");
        assertThat(((Map<?, ?>) trocas.get(0)).get("trocadoPor")).isEqualTo(marli.toString());
        assertThat(Instant.parse(((Map<?, ?>) trocas.get(0)).get("trocadoEm").toString()))
                .isBetween(agora().minus(5, ChronoUnit.MINUTES), agora());
    }

    @Test
    @DisplayName("4 · o mesmo documento, com outra máscara, é 200 e não entra no histórico; o inválido é 400")
    void o_mesmo_documento_e_o_invalido() {
        Map<?, ?> igual = corpo(put(DOCUMENTO, loja, marli, "{\"documento\":\"12.345.678/0001-95\"}"));
        assertThat((List<?>) igual.get("trocas")).isEmpty();

        ProblemDetail recusa = problema(put(DOCUMENTO, loja, marli, "{\"documento\":\"123\"}"), 400);
        assertThat(recusa.getDetail()).isEqualTo("documento inválido: informe um CPF ou um CNPJ");
        assertThat((List<?>) corpo(get(DOCUMENTO, loja, marli)).get("trocas")).isEmpty();
    }

    @Test
    @DisplayName("5 · colaborador com CONFIGURAR_LOJA muda o troco, e não lê nem troca o documento")
    void o_documento_e_do_administrador() {
        UUID gerente = membros.salvar(Membro.colaborador(UUID.randomUUID(), loja,
                EnumSet.of(Permissao.CONFIGURAR_LOJA), agora())).getUsuarioId();

        put(TROCO, loja, gerente, CORPOS.get(TROCO)).expectStatus().isOk();
        get(DOCUMENTO, loja, gerente).expectStatus().isForbidden();
        put(DOCUMENTO, loja, gerente, CORPOS.get(DOCUMENTO)).expectStatus().isForbidden();

        assertThat(gravada(loja).getIdentificacao().documento()).isEqualTo(LojaDeTeste.documento());
    }

    // ── o fuso ──────────────────────────────────────────────────────────────

    @Test
    @DisplayName("6 · troca o fuso com a loja fora do horário, e o GET lê de volta; fuso de fora do Brasil é 400")
    void troca_o_fuso() {
        put(FUSO, loja, marli, CORPOS.get(FUSO)).expectStatus().isOk();
        assertThat(corpo(get(FUSO, loja, marli)).get("fusoHorario")).isEqualTo("America/Recife");

        ProblemDetail recusa = problema(put(FUSO, loja, marli, "{\"fusoHorario\":\"Europe/Lisbon\"}"), 400);
        assertThat(recusa.getDetail()).isEqualTo("fuso horário inválido");
        assertThat(gravada(loja).getIdentificacao().fusoHorario().identificador()).isEqualTo("America/Recife");
    }

    @Test
    @DisplayName("7 · com a loja no horário, trocar o fuso é 409 com a frase, e nada muda — nem pausada")
    void fuso_com_a_loja_no_horario() {
        for (Pausa pausa : List.of(Pausa.nenhuma(), Pausa.indefinida("a cozinha atolou"))) {
            UUID aberta = lojas.salvar(sempreNoHorario(pausa)).getId();
            UUID dona = membros.salvar(Membro.fundador(UUID.randomUUID(), aberta, agora())).getUsuarioId();

            ProblemDetail recusa = problema(put(FUSO, aberta, dona, CORPOS.get(FUSO)), 409);

            assertThat(recusa.getDetail())
                    .isEqualTo("a loja está no horário de funcionamento; troque o fuso depois que ela fechar");
            assertThat(gravada(aberta).getIdentificacao().fusoHorario()).isEqualTo(FusoHorario.PADRAO);
        }
    }

    // ── as modalidades ──────────────────────────────────────────────────────

    @Test
    @DisplayName("8 · tira a retirada: o mínimo dela sai, o desconto zera, o da entrega fica — e a loja é lida de volta")
    void tira_a_retirada() {
        Map<?, ?> resposta = corpo(put(MODALIDADES, loja, marli, CORPOS.get(MODALIDADES)));
        assertThat(resposta.get("tipoDeOperacao")).isEqualTo("MISTA");
        assertThat(resposta.get("metodosPorModalidade")).isEqualTo(Map.of("ENTREGA", List.of("PIX")));

        Operacao gravada = gravada(loja).getOperacao();
        assertThat(gravada.tipoDeOperacao()).isEqualTo(TipoDeOperacao.MISTA);
        assertThat(gravada.metodosDe(Modalidade.ENTREGA)).containsExactly(MetodoPagamento.PIX);
        assertThat(gravada.pedidoMinimoPorModalidade())
                .containsExactlyEntriesOf(Map.of(Modalidade.ENTREGA, Money.de("25.00")));
        assertThat(gravada.descontoDeRetirada()).isEqualTo(Money.ZERO);
        assertThat(corpo(get(MODALIDADES, loja, marli))).isEqualTo(resposta);
    }

    @Test
    @DisplayName("9 · nenhuma modalidade, modalidade sem forma de pagar e modalidade desconhecida são 400")
    void recusas_das_modalidades() {
        for (String mapa : List.of("{}", "{\"ENTREGA\":[]}")) {
            ProblemDetail recusa = problema(put(MODALIDADES, loja, marli,
                    "{\"tipoDeOperacao\":\"MISTA\",\"metodosPorModalidade\":" + mapa + "}"), 400);
            assertThat(recusa.getDetail())
                    .isEqualTo("escolha ao menos uma modalidade, e uma forma de pagar para cada uma");
        }
        put(MODALIDADES, loja, marli,
                "{\"tipoDeOperacao\":\"MISTA\",\"metodosPorModalidade\":{\"DRONE\":[\"PIX\"]}}")
                .expectStatus().isBadRequest();
        assertThat(gravada(loja).getOperacao()).isEqualTo(LojaDeTeste.operacao());
    }

    // ── o troco ─────────────────────────────────────────────────────────────

    @Test
    @DisplayName("10 · troca a política de troco e lê de volta; fundo negativo e campo que falta são 400")
    void troca_o_troco() {
        put(TROCO, loja, marli, CORPOS.get(TROCO)).expectStatus().isOk();
        assertThat(corpo(get(TROCO, loja, marli)).get("aceitaPedidoSemTrocoDisponivel")).isEqualTo(true);
        assertThat(gravada(loja).getPoliticaDeTroco().fundoMaximoDeTroco()).isEqualTo(Money.de("80.00"));

        ProblemDetail negativo = problema(put(TROCO, loja, marli,
                "{\"fundoMaximoDeTroco\":-1,\"aceitaPedidoSemTrocoDisponivel\":true}"), 400);
        assertThat(negativo.getDetail()).isEqualTo("o fundo máximo de troco não pode ser negativo");

        put(TROCO, loja, marli, "{\"fundoMaximoDeTroco\":10}").expectStatus().isBadRequest();
        assertThat(gravada(loja).getPoliticaDeTroco().aceitaPedidoSemTrocoDisponivel())
                .as("o campo omitido não vira false").isTrue();
    }

    @Test
    @DisplayName("13 · fundo de troco maior que a coluna é 400, e não 500; nada muda")
    void fundo_maior_que_a_coluna() {
        put(TROCO, loja, marli,
                "{\"fundoMaximoDeTroco\":100000000000000000,\"aceitaPedidoSemTrocoDisponivel\":true}")
                .expectStatus().isBadRequest();
        assertThat(gravada(loja).getPoliticaDeTroco()).isEqualTo(LojaDeTeste.troco());
    }

    // ── a autorização, nas dez operações ────────────────────────────────────

    @Test
    @DisplayName("11 · sem token é 401; sem CONFIGURAR_LOJA é 403 — nas dez")
    void sem_token_e_sem_permissao() {
        CORPOS.forEach((caminho, corpo) -> {
            cliente().get().uri(caminho.formatted(loja)).exchange().expectStatus().isUnauthorized();
            cliente().put().uri(caminho.formatted(loja))
                    .contentType(MediaType.APPLICATION_JSON).body(corpo)
                    .exchange().expectStatus().isUnauthorized();
            get(caminho, loja, bia).expectStatus().isForbidden();
            assertThat(problema(put(caminho, loja, bia, corpo), 403).getDetail())
                    .isEqualTo("sem acesso a este estabelecimento");
        });
        assertThat(gravada(loja).getIdentificacao()).isEqualTo(LojaDeTeste.identificacao(FusoHorario.PADRAO));
        assertThat(gravada(loja).getOperacao()).isEqualTo(LojaDeTeste.operacao());
    }

    @Test
    @DisplayName("12 · loja de outra pessoa dá o mesmo 403 que loja inexistente, e não muda")
    void outra_loja_e_igual_a_inexistente() {
        UUID vizinha = lojas.salvar(LojaDeTeste.semHorario()).getId();
        membros.salvar(Membro.fundador(UUID.randomUUID(), vizinha, agora()));

        CORPOS.forEach((caminho, corpo) -> {
            String deOutra = put(caminho, vizinha, marli, corpo).expectStatus().isForbidden()
                    .expectBody(String.class).returnResult().getResponseBody();
            String inexistente = put(caminho, UUID.randomUUID(), marli, corpo).expectStatus().isForbidden()
                    .expectBody(String.class).returnResult().getResponseBody();
            assertThat(semInstance(deOutra)).isEqualTo(semInstance(inexistente));
        });
        assertThat(gravada(vizinha).getIdentificacao())
                .isEqualTo(LojaDeTeste.identificacao(FusoHorario.PADRAO));
    }

    // ── apoio ───────────────────────────────────────────────────────────────

    /** Duas faixas que cobrem o dia inteiro, todo dia: o teste não depende da hora em que roda. */
    static Estabelecimento sempreNoHorario(Pausa pausa) {
        Map<DayOfWeek, List<Faixa>> horario = new EnumMap<>(DayOfWeek.class);
        for (DayOfWeek dia : DayOfWeek.values()) {
            horario.put(dia, List.of(Faixa.de("00:00", "12:00"), Faixa.de("12:00", "00:00")));
        }
        return Estabelecimento.novo(
                LojaDeTeste.identificacao(FusoHorario.PADRAO), LojaDeTeste.operacao(), LojaDeTeste.troco(),
                new Disponibilidade(horario, pausa), LojaDeTeste.areas());
    }

    private Estabelecimento gravada(UUID qual) {
        return lojas.buscarPorId(qual).orElseThrow();
    }

    private static Map<?, ?> corpo(RestTestClient.ResponseSpec resposta) {
        return resposta.expectStatus().isOk().expectBody(Map.class).returnResult().getResponseBody();
    }

    private static ProblemDetail problema(RestTestClient.ResponseSpec resposta, int codigo) {
        return resposta.expectStatus().isEqualTo(codigo)
                .expectBody(ProblemDetail.class).returnResult().getResponseBody();
    }

    private RestTestClient.ResponseSpec put(String caminho, UUID estabelecimento, UUID quem, String corpo) {
        return cliente().put().uri(caminho.formatted(estabelecimento))
                .header("Authorization", "Bearer " + IDENTITY.tokenDe(quem))
                .contentType(MediaType.APPLICATION_JSON)
                .body(corpo)
                .exchange();
    }

    private RestTestClient.ResponseSpec get(String caminho, UUID estabelecimento, UUID quem) {
        return cliente().get().uri(caminho.formatted(estabelecimento))
                .header("Authorization", "Bearer " + IDENTITY.tokenDe(quem))
                .exchange();
    }

    private RestTestClient cliente() {
        return RestTestClient.bindToServer().baseUrl("http://localhost:" + porta).build();
    }

    private static String semInstance(String corpo) {
        return corpo.replaceAll("\"instance\":\"[^\"]*\"", "");
    }
}
