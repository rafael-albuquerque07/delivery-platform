package com.deliveryplatform.catalog.unit;

import com.deliveryplatform.catalog.domain.exception.GrupoNaoEncontrado;
import com.deliveryplatform.catalog.domain.exception.OpcaoNaoEncontrada;
import com.deliveryplatform.catalog.domain.exception.RegraDoCatalogoViolada;
import com.deliveryplatform.catalog.domain.exception.RegraDoCatalogoViolada.Motivo;
import com.deliveryplatform.catalog.domain.model.EstadoDeDisponibilidade;
import com.deliveryplatform.catalog.domain.model.EstadoDePublicacao;
import com.deliveryplatform.catalog.domain.model.GrupoDeOpcoes;
import com.deliveryplatform.catalog.domain.model.ModoDeControle;
import com.deliveryplatform.catalog.domain.model.Opcao;
import com.deliveryplatform.catalog.domain.model.Produto;
import com.deliveryplatform.catalog.support.Precos;
import com.deliveryplatform.catalog.support.ProdutoDeTeste;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * A correção no agregado (ADR-093). A margherita publicada custa 49,90 e tem o grupo "Tamanho", escolha um:
 * Pequena 0, Média 8, Grande 16.
 */
class CorrecaoDoProdutoTest {

    private static final LocalDate ONTEM = LocalDate.of(2026, 9, 25);

    private static void corrigir(Produto produto, String nome, String preco) {
        produto.corrigir(produto.getCategoriaId(), nome, null, Precos.reais(preco),
                produto.getModoDeControle());
    }

    private static void recusa(Motivo motivo, ThrowingCallable correcao) {
        assertThatThrownBy(correcao)
                .isInstanceOf(RegraDoCatalogoViolada.class)
                .satisfies(e -> assertThat(((RegraDoCatalogoViolada) e).motivo()).isEqualTo(motivo));
    }

    // ── o produto ───────────────────────────────────────────────────────────

    @Test
    @DisplayName("no cardápio: troca os cinco campos, e o estado, os grupos e o id ficam")
    void corrige_o_publicado() {
        Produto pizza = ProdutoDeTeste.margheritaPublicada();
        UUID id = pizza.getId();
        List<GrupoDeOpcoes> grupos = pizza.getGruposDeOpcoes();
        UUID outraSecao = UUID.randomUUID();

        pizza.corrigir(outraSecao, " Pizza marguerita ", "molho e manjericão", Precos.reais("52.00"),
                ModoDeControle.QUALITATIVO);

        assertThat(pizza.getId()).isEqualTo(id);
        assertThat(pizza.getCategoriaId()).isEqualTo(outraSecao);
        assertThat(pizza.getNome()).isEqualTo("Pizza marguerita");
        assertThat(pizza.getDescricao()).isEqualTo("molho e manjericão");
        assertThat(pizza.getPrecoBase()).isEqualTo(Precos.reais("52.00"));
        assertThat(pizza.getEstadoDePublicacao()).isEqualTo(EstadoDePublicacao.ATIVO);
        assertThat(pizza.getGruposDeOpcoes()).isEqualTo(grupos);
    }

    @Test
    @DisplayName("no cardápio, preço zero é recusado, e o produto fica inteiro como estava")
    void publicado_com_preco_zero() {
        Produto pizza = ProdutoDeTeste.margheritaPublicada();
        UUID secao = pizza.getCategoriaId();

        recusa(Motivo.PUBLICACAO_SEM_PRECO, () -> pizza.corrigir(UUID.randomUUID(), "Outro nome",
                "outra", Precos.zero(), ModoDeControle.SEM_CONTROLE));

        assertThat(pizza.getNome()).isEqualTo("Pizza margherita");
        assertThat(pizza.getPrecoBase()).isEqualTo(Precos.reais("49.90"));
        assertThat(pizza.getCategoriaId()).isEqualTo(secao);
        assertThat(pizza.getModoDeControle()).isEqualTo(ModoDeControle.QUALITATIVO);
    }

    @Test
    @DisplayName("no cardápio, baixar o preço até um desconto levá-lo a zero é recusado (C2)")
    void publicado_que_ficaria_de_graca() {
        Produto pizza = ProdutoDeTeste.margherita();
        pizza.acrescentarGrupo(ProdutoDeTeste.adicionais(true));
        pizza.publicar();

        recusa(Motivo.PUBLICACAO_PRECO_NAO_POSITIVO, () -> corrigir(pizza, "Pizza", "2.00"));

        assertThat(pizza.getPrecoBase()).isEqualTo(Precos.reais("49.90"));
    }

    @Test
    @DisplayName("em rascunho, preço zero passa; negativo é recusado em qualquer estado")
    void rascunho_com_preco_zero() {
        Produto rascunho = ProdutoDeTeste.margherita();

        corrigir(rascunho, "Pizza", "0.00");

        assertThat(rascunho.getPrecoBase()).isEqualTo(Precos.reais("0.00"));
        recusa(Motivo.PRECO_BASE_INVALIDO, () -> corrigir(rascunho, "Pizza", "-1.00"));
    }

    @Test
    @DisplayName("quem passa a SEM_CONTROLE estando esgotado volta a disponível; quem segue QUALITATIVO não")
    void sem_controle_volta_a_disponivel() {
        Produto pizza = ProdutoDeTeste.esgotadoHojeEm(ONTEM);

        corrigir(pizza, "Pizza", "50.00");
        assertThat(pizza.getDisponibilidade().estado()).isEqualTo(EstadoDeDisponibilidade.ESGOTADO_HOJE);

        pizza.corrigir(pizza.getCategoriaId(), "Pizza", null, Precos.reais("50.00"),
                ModoDeControle.SEM_CONTROLE);
        assertThat(pizza.getDisponibilidade().estado()).isEqualTo(EstadoDeDisponibilidade.DISPONIVEL);
    }

    // ── o grupo e a opção ───────────────────────────────────────────────────

    @Test
    @DisplayName("corrige o nome e os limites do grupo, e as opções ficam")
    void corrige_o_grupo() {
        Produto pizza = ProdutoDeTeste.margheritaPublicada();
        GrupoDeOpcoes tamanho = pizza.getGruposDeOpcoes().get(0);

        pizza.corrigirGrupo(tamanho.id(), "Escolha o tamanho", 0, 2);

        GrupoDeOpcoes depois = pizza.getGruposDeOpcoes().get(0);
        assertThat(depois.id()).isEqualTo(tamanho.id());
        assertThat(depois.nome()).isEqualTo("Escolha o tamanho");
        assertThat(depois.minEscolhas()).isEqualTo(0);
        assertThat(depois.maxEscolhas()).isEqualTo(2);
        assertThat(depois.opcoes()).isEqualTo(tamanho.opcoes());
    }

    @Test
    @DisplayName("no cardápio, máximo maior que as opções é recusado (C4), e o grupo fica; em rascunho passa")
    void teto_inalcancavel() {
        Produto publicada = ProdutoDeTeste.margheritaPublicada();
        UUID grupo = publicada.getGruposDeOpcoes().get(0).id();
        recusa(Motivo.PUBLICACAO_TETO_INALCANCAVEL, () -> publicada.corrigirGrupo(grupo, "Tamanho", 1, 4));
        assertThat(publicada.getGruposDeOpcoes().get(0).maxEscolhas()).isEqualTo(1);

        Produto rascunho = ProdutoDeTeste.margherita();
        rascunho.acrescentarGrupo(ProdutoDeTeste.tamanho(3));
        rascunho.corrigirGrupo(rascunho.getGruposDeOpcoes().get(0).id(), "Tamanho", 1, 4);
        assertThat(rascunho.getGruposDeOpcoes().get(0).maxEscolhas()).isEqualTo(4);
    }

    @Test
    @DisplayName("mudar o preço de um tamanho não muda os outros, e a opção esgotada continua esgotada")
    void corrige_a_opcao() {
        Produto pizza = ProdutoDeTeste.comOpcaoEsgotadaHojeEm(ONTEM);
        GrupoDeOpcoes tamanho = pizza.getGruposDeOpcoes().get(0);
        Opcao pequena = tamanho.opcoes().get(0);

        pizza.corrigirOpcao(tamanho.id(), pequena.id(), "Broto", Precos.reais("2.00"));

        List<Opcao> depois = pizza.getGruposDeOpcoes().get(0).opcoes();
        assertThat(depois.get(0).id()).isEqualTo(pequena.id());
        assertThat(depois.get(0).nome()).isEqualTo("Broto");
        assertThat(depois.get(0).acrescimo()).isEqualTo(Precos.reais("2.00"));
        assertThat(depois.get(0).disponibilidade()).isEqualTo(pequena.disponibilidade());
        assertThat(depois.get(1)).isEqualTo(tamanho.opcoes().get(1));
        assertThat(depois.get(2)).isEqualTo(tamanho.opcoes().get(2));
    }

    @Test
    @DisplayName("no cardápio, acréscimo que deixa a pizza de graça é recusado (C2), e a opção fica")
    void opcao_que_zera() {
        Produto pizza = ProdutoDeTeste.margheritaPublicada();
        GrupoDeOpcoes tamanho = pizza.getGruposDeOpcoes().get(0);
        UUID grande = tamanho.opcoes().get(2).id();

        recusa(Motivo.PUBLICACAO_PRECO_NAO_POSITIVO,
                () -> pizza.corrigirOpcao(tamanho.id(), grande, "Grande", Precos.reais("-49.90")));

        assertThat(pizza.getGruposDeOpcoes().get(0)).isEqualTo(tamanho);
    }

    @Test
    @DisplayName("grupo e opção que não são deste produto estouram")
    void ids_alheios() {
        Produto pizza = ProdutoDeTeste.margheritaPublicada();
        UUID tamanho = pizza.getGruposDeOpcoes().get(0).id();

        assertThatThrownBy(() -> pizza.corrigirGrupo(UUID.randomUUID(), "X", 0, 1))
                .isInstanceOf(GrupoNaoEncontrado.class);
        assertThatThrownBy(() -> pizza.corrigirOpcao(tamanho, UUID.randomUUID(), "X", Precos.zero()))
                .isInstanceOf(OpcaoNaoEncontrada.class);
        assertThatThrownBy(() -> pizza.corrigirOpcao(UUID.randomUUID(), UUID.randomUUID(), "X", Precos.zero()))
                .isInstanceOf(OpcaoNaoEncontrada.class);
    }
}
