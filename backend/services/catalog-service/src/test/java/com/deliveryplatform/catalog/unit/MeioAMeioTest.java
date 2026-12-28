package com.deliveryplatform.catalog.unit;

import com.deliveryplatform.catalog.api.error.TratadorDeErros;
import com.deliveryplatform.catalog.domain.exception.OpcoesIndisponiveis;
import com.deliveryplatform.catalog.domain.exception.RegraDoCatalogoViolada;
import com.deliveryplatform.catalog.domain.exception.RegraDoCatalogoViolada.Motivo;
import com.deliveryplatform.catalog.domain.model.Categoria;
import com.deliveryplatform.catalog.domain.model.Disponibilidade;
import com.deliveryplatform.catalog.domain.model.GrupoDeOpcoes;
import com.deliveryplatform.catalog.domain.model.LinhaCotada;
import com.deliveryplatform.catalog.domain.model.MeioAMeio;
import com.deliveryplatform.catalog.domain.model.ModoDeControle;
import com.deliveryplatform.catalog.domain.model.Opcao;
import com.deliveryplatform.catalog.domain.model.Produto;
import com.deliveryplatform.catalog.domain.model.RegraDoMeioAMeio;
import com.deliveryplatform.catalog.domain.model.SaboresQueCombinam;
import com.deliveryplatform.catalog.support.Precos;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * A pizza de dois sabores (ADR-094). Calabresa: base 40, Grande +15. Camarão: base 60, Grande +25. As duas têm
 * Borda (0 a 1: Catupiry +8, Cheddar +6) e Adicionais (0 a 3: Bacon, Milho +2, Sem queijo -4). O bacon custa
 * 6 na calabresa e 7 no camarão.
 */
class MeioAMeioTest {

    private static final UUID LOJA = UUID.randomUUID();

    private final Categoria pizzas = Categoria.nova(LOJA, "Pizzas", 0);
    private final Produto calabresa = pizza(pizzas.getId(), "Calabresa", "40.00", "15.00", "6.00", "Tamanho", "Grande");
    private final Produto camarao = pizza(pizzas.getId(), "Camarão", "60.00", "25.00", "7.00", "tamanho ", "GRANDE");

    private static Produto pizza(UUID secao, String nome, String base, String grande, String bacon,
                                 String nomeDoTamanho, String nomeDaGrande) {
        Produto p = Produto.rascunho(LOJA, secao, nome, Precos.reais(base), ModoDeControle.QUALITATIVO, 0);
        p.acrescentarGrupo(GrupoDeOpcoes.novo(nomeDoTamanho, 1, 1, 0, List.of(
                Opcao.nova("Média", Precos.zero(), 0), Opcao.nova(nomeDaGrande, Precos.reais(grande), 1))));
        p.acrescentarGrupo(GrupoDeOpcoes.novo("Borda", 0, 1, 1, List.of(
                Opcao.nova("Catupiry", Precos.reais("8.00"), 0), Opcao.nova("Cheddar", Precos.reais("6.00"), 1))));
        p.acrescentarGrupo(GrupoDeOpcoes.novo("Adicionais", 0, 3, 2, List.of(
                Opcao.nova("Bacon", Precos.reais(bacon), 0), Opcao.nova("Milho", Precos.reais("2.00"), 1),
                Opcao.nova("Sem queijo", Precos.reais("-4.00"), 2))));
        p.publicar();
        return p;
    }

    private static LinhaCotada cotar(Produto p, int quantidade, String... opcoes) {
        List<UUID> ids = java.util.Arrays.stream(opcoes)
                .map(nome -> p.getGruposDeOpcoes().stream().flatMap(g -> g.opcoes().stream())
                        .filter(o -> o.nome().equalsIgnoreCase(nome)).findFirst().orElseThrow().id())
                .toList();
        return p.cotar(quantidade, ids);
    }

    private LinhaCotada juntar(RegraDoMeioAMeio regra, LinhaCotada primeira, LinhaCotada segunda) {
        return MeioAMeio.juntar(regra, List.of(calabresa, camarao), List.of(primeira, segunda));
    }

    private static void recusa(Motivo motivo, int status, String frase, ThrowingCallable ato) {
        assertThatThrownBy(ato).isInstanceOf(RegraDoCatalogoViolada.class).satisfies(e -> {
            RegraDoCatalogoViolada violada = (RegraDoCatalogoViolada) e;
            assertThat(violada.motivo()).isEqualTo(motivo);
            var problema = new TratadorDeErros().regraViolada(violada);
            assertThat(problema.getStatus()).isEqualTo(status);
            assertThat(problema.getDetail()).isEqualTo(frase);
        });
    }

    // ── o preço ─────────────────────────────────────────────────────────────

    @Test
    @DisplayName("média: Calabresa Grande 55 com Camarão Grande 85 custa 70, e duas custam 140")
    void media() {
        LinhaCotada linha = juntar(RegraDoMeioAMeio.MEDIA,
                cotar(calabresa, 2, "Grande"), cotar(camarao, 2, "Grande"));

        assertThat(linha.precoDoSabor()).isEqualTo(Precos.reais("55.00"));
        assertThat(linha.outrosSabores().get(0).precoDoSabor()).isEqualTo(Precos.reais("85.00"));
        assertThat(linha.precoUnitario()).isEqualTo(Precos.reais("70.00"));
        assertThat(linha.subtotal()).isEqualTo(Precos.reais("140.00"));
        assertThat(linha.regraDoMeioAMeio()).isEqualTo(RegraDoMeioAMeio.MEDIA);
        assertThat(linha.nomeDoProduto()).isEqualTo("Calabresa");
        assertThat(linha.outrosSabores().get(0).nomeDoProduto()).isEqualTo("Camarão");
    }

    @Test
    @DisplayName("mais cara: a mesma pizza custa 85, em qualquer ordem")
    void mais_cara() {
        LinhaCotada barataPrimeiro = juntar(RegraDoMeioAMeio.MAIS_CARA,
                cotar(calabresa, 1, "Grande"), cotar(camarao, 1, "Grande"));
        LinhaCotada caraPrimeiro = MeioAMeio.juntar(RegraDoMeioAMeio.MAIS_CARA, List.of(camarao, calabresa),
                List.of(cotar(camarao, 1, "Grande"), cotar(calabresa, 1, "Grande")));

        assertThat(barataPrimeiro.precoUnitario()).isEqualTo(Precos.reais("85.00"));
        assertThat(caraPrimeiro.precoUnitario()).isEqualTo(Precos.reais("85.00"));
    }

    @Test
    @DisplayName("a média com meio centavo arredonda para cima, como toda conta da ADR-009")
    void media_com_meio_centavo() {
        Produto quarenta = pizza(pizzas.getId(), "Alho", "40.01", "15.00", "6.00", "Tamanho", "Grande");

        LinhaCotada linha = MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, List.of(quarenta, camarao),
                List.of(cotar(quarenta, 1, "Média"), cotar(camarao, 1, "Média")));

        assertThat(linha.precoUnitario()).isEqualTo(Precos.reais("50.01"));
    }

    @Test
    @DisplayName("bacon numa metade soma o bacon inteiro; o mesmo bacon nas duas soma uma vez, pelo maior")
    void adicional() {
        assertThat(juntar(RegraDoMeioAMeio.MEDIA,
                cotar(calabresa, 1, "Grande", "Bacon"), cotar(camarao, 1, "Grande")).precoUnitario())
                .isEqualTo(Precos.reais("76.00"));
        assertThat(juntar(RegraDoMeioAMeio.MEDIA,
                cotar(calabresa, 1, "Grande", "Bacon"), cotar(camarao, 1, "Grande", "Bacon")).precoUnitario())
                .isEqualTo(Precos.reais("77.00"));
        assertThat(juntar(RegraDoMeioAMeio.MEDIA,
                cotar(calabresa, 1, "Grande", "Bacon"), cotar(camarao, 1, "Grande", "Milho")).precoUnitario())
                .isEqualTo(Precos.reais("78.00"));
    }

    @Test
    @DisplayName("a borda é uma: dita num sabor ou nos dois, custa uma vez; duas bordas diferentes são recusadas")
    void borda() {
        assertThat(juntar(RegraDoMeioAMeio.MEDIA,
                cotar(calabresa, 1, "Grande", "Catupiry"), cotar(camarao, 1, "Grande")).precoUnitario())
                .isEqualTo(Precos.reais("78.00"));
        assertThat(juntar(RegraDoMeioAMeio.MEDIA,
                cotar(calabresa, 1, "Grande", "Catupiry"), cotar(camarao, 1, "Grande", "Catupiry")).precoUnitario())
                .isEqualTo(Precos.reais("78.00"));
        recusa(Motivo.MEIO_A_MEIO_ESCOLHA_DIFERENTE, 400,
                "no meio a meio, «Borda» é uma escolha só, para a pizza inteira; escolha a mesma nos dois sabores",
                () -> juntar(RegraDoMeioAMeio.MEDIA,
                        cotar(calabresa, 1, "Grande", "Catupiry"), cotar(camarao, 1, "Grande", "Cheddar")));
    }

    @Test
    @DisplayName("a borda com dois preços custa o maior, dita num sabor, no outro ou nos dois; o bacon segue o da metade dele")
    void borda_pelo_maior_preco() {
        Produto atum = pizza(pizzas.getId(), "Atum", "60.00", "25.00", "7.00", "Tamanho", "Grande");
        Opcao catupiry = atum.getGruposDeOpcoes().get(1).opcoes().get(0);
        atum.corrigirOpcao(atum.getGruposDeOpcoes().get(1).id(), catupiry.id(), "CATUPIRY", Precos.reais("10.00"));
        List<Produto> dois = List.of(calabresa, atum);

        assertThat(MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, dois,
                List.of(cotar(calabresa, 1, "Grande", "Catupiry"), cotar(atum, 1, "Grande"))).precoUnitario())
                .as("dita só na calabresa, onde custa 8").isEqualTo(Precos.reais("80.00"));
        assertThat(MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, dois,
                List.of(cotar(calabresa, 1, "Grande"), cotar(atum, 1, "Grande", "Catupiry"))).precoUnitario())
                .isEqualTo(Precos.reais("80.00"));
        assertThat(MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, dois, List.of(cotar(calabresa, 1, "Grande", "Catupiry"),
                cotar(atum, 1, "Grande", "Catupiry"))).precoUnitario()).isEqualTo(Precos.reais("80.00"));
        assertThat(MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, dois,
                List.of(cotar(calabresa, 1, "Grande", "Bacon"), cotar(atum, 1, "Grande"))).precoUnitario())
                .as("o bacon é de uma metade: 6 na calabresa, e não os 7 do atum").isEqualTo(Precos.reais("76.00"));
    }

    @Test
    @DisplayName("a borda que acabou só no outro sabor é vendida, e pelo mesmo valor; dita no sabor em que acabou, cai")
    void borda_esgotada_so_no_outro() {
        Produto atum = pizza(pizzas.getId(), "Atum", "60.00", "25.00", "7.00", "Tamanho", "Grande");
        GrupoDeOpcoes borda = atum.getGruposDeOpcoes().get(1);
        UUID catupiry = borda.opcoes().get(0).id();
        atum.corrigirOpcao(borda.id(), catupiry, "Catupiry", Precos.reais("10.00"));
        atum.marcarOpcao(borda.id(), catupiry, Disponibilidade.esgotadoIndeterminado(null, null));

        assertThat(MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, List.of(calabresa, atum),
                List.of(cotar(calabresa, 1, "Grande", "Catupiry"), cotar(atum, 1, "Grande"))).precoUnitario())
                .as("10, o maior preço, e não os 8 da calabresa").isEqualTo(Precos.reais("80.00"));
        assertThatThrownBy(() -> cotar(atum, 1, "Grande", "Catupiry")).isInstanceOf(OpcoesIndisponiveis.class);
    }

    @Test
    @DisplayName("tirar o queijo de uma metade desconta meio queijo; das duas, o queijo inteiro")
    void desconto() {
        assertThat(juntar(RegraDoMeioAMeio.MEDIA,
                cotar(calabresa, 1, "Grande", "Sem queijo"), cotar(camarao, 1, "Grande")).precoUnitario())
                .isEqualTo(Precos.reais("68.00"));
        assertThat(juntar(RegraDoMeioAMeio.MEDIA,
                cotar(calabresa, 1, "Grande", "Sem queijo"), cotar(camarao, 1, "Grande", "Sem queijo")).precoUnitario())
                .isEqualTo(Precos.reais("66.00"));
    }

    @Test
    @DisplayName("o desconto da escolha única é da pizza inteira: dito num sabor, no outro ou nos dois, o preço é o mesmo")
    void desconto_da_pizza_inteira() {
        calabresa.acrescentarGrupo(GrupoDeOpcoes.novo("Acabamento", 0, 1, 3, List.of(
                Opcao.nova("Sem borda", Precos.reais("-6.00"), 0))));
        LinhaCotada soNaCalabresa = cotar(calabresa, 1, "Grande", "Sem borda");
        assertThat(juntar(RegraDoMeioAMeio.MEDIA, soNaCalabresa, cotar(camarao, 1, "Grande")).precoUnitario())
                .as("o camarão não tem a opção, e não desconta nada").isEqualTo(Precos.reais("67.00"));

        camarao.acrescentarGrupo(GrupoDeOpcoes.novo("acabamento", 0, 1, 3, List.of(
                Opcao.nova("SEM BORDA", Precos.reais("-8.00"), 0))));
        LinhaCotada soNoCamarao = cotar(camarao, 1, "Grande", "Sem borda");
        assertThat(juntar(RegraDoMeioAMeio.MEDIA, soNaCalabresa, cotar(camarao, 1, "Grande")).precoUnitario())
                .as("cada um com o valor dele: 70 menos a média de 6 e 8").isEqualTo(Precos.reais("63.00"));
        assertThat(juntar(RegraDoMeioAMeio.MEDIA, cotar(calabresa, 1, "Grande"), soNoCamarao).precoUnitario())
                .isEqualTo(Precos.reais("63.00"));
        assertThat(juntar(RegraDoMeioAMeio.MEDIA, soNaCalabresa, soNoCamarao).precoUnitario())
                .isEqualTo(Precos.reais("63.00"));
    }

    // ── o que combina ───────────────────────────────────────────────────────

    @Test
    @DisplayName("Grande com Média é recusado; 'Grande' e 'GRANDE', 'Tamanho' e 'tamanho ', são o mesmo")
    void tamanhos_diferentes() {
        recusa(Motivo.MEIO_A_MEIO_ESCOLHA_DIFERENTE, 400,
                "no meio a meio, «tamanho» é uma escolha só, para a pizza inteira; escolha a mesma nos dois sabores",
                () -> juntar(RegraDoMeioAMeio.MEDIA, cotar(calabresa, 1, "Grande"), cotar(camarao, 1, "Média")));
    }

    @Test
    @DisplayName("o tamanho que um dos dois não tem é 409 com o nome dos dois; no que os dois têm, a pizza sai")
    void tamanho_que_falta_em_um() {
        Produto frango = pizza(pizzas.getId(), "Frango", "42.00", "15.00", "6.00", "Tamanho", "G");
        List<Produto> dois = List.of(calabresa, frango);
        String frase = "«Calabresa» e «Frango» não se combinam em meio a meio nesta loja";

        recusa(Motivo.MEIO_A_MEIO_NAO_COMBINAM, 409, frase, () -> MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, dois,
                List.of(cotar(calabresa, 1, "Grande"), cotar(frango, 1, "G"))));
        recusa(Motivo.MEIO_A_MEIO_NAO_COMBINAM, 409, frase, () -> MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, dois,
                List.of(cotar(calabresa, 1, "Grande"), cotar(frango, 1, "Média"))));
        assertThat(MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, dois,
                List.of(cotar(calabresa, 1, "Média"), cotar(frango, 1, "Média"))).precoUnitario())
                .isEqualTo(Precos.reais("41.00"));
    }

    @Test
    @DisplayName("a seção liga com a média quando ninguém diz a regra, e religar começa da média de novo")
    void a_regra_da_secao() {
        List<Produto> dois = List.of(calabresa, camarao);
        pizzas.aceitarMeioAMeio(null);
        assertThat(MeioAMeio.regraDe(Optional.of(pizzas), dois)).isEqualTo(RegraDoMeioAMeio.MEDIA);

        pizzas.aceitarMeioAMeio(RegraDoMeioAMeio.MAIS_CARA);
        assertThat(MeioAMeio.regraDe(Optional.of(pizzas), dois)).isEqualTo(RegraDoMeioAMeio.MAIS_CARA);

        pizzas.recusarMeioAMeio();
        pizzas.aceitarMeioAMeio(null);
        assertThat(MeioAMeio.regraDe(Optional.of(pizzas), dois)).isEqualTo(RegraDoMeioAMeio.MEDIA);
    }

    @Test
    @DisplayName("não combinam: seção desligada, seção que não existe, sabor tirado, outra seção, e sem o mesmo tamanho")
    void nao_combinam() {
        String frase = "«Calabresa» e «%s» não se combinam em meio a meio nesta loja";
        List<Produto> dois = List.of(calabresa, camarao);
        recusa(Motivo.MEIO_A_MEIO_NAO_COMBINAM, 409, frase.formatted("Camarão"),
                () -> MeioAMeio.regraDe(Optional.of(pizzas), dois));
        recusa(Motivo.MEIO_A_MEIO_NAO_COMBINAM, 409, frase.formatted("Camarão"),
                () -> MeioAMeio.regraDe(Optional.empty(), dois));

        pizzas.aceitarMeioAMeio(null);
        Produto doce = pizza(UUID.randomUUID(), "Banana", "35.00", "10.00", "6.00", "Tamanho", "Grande");
        recusa(Motivo.MEIO_A_MEIO_NAO_COMBINAM, 409, frase.formatted("Banana"),
                () -> MeioAMeio.regraDe(Optional.of(pizzas), List.of(calabresa, doce)));
        Produto semTamanho = Produto.rascunho(LOJA, pizzas.getId(), "Calzone", Precos.reais("30.00"),
                ModoDeControle.QUALITATIVO, 0);
        recusa(Motivo.MEIO_A_MEIO_NAO_COMBINAM, 409, frase.formatted("Calzone"),
                () -> MeioAMeio.regraDe(Optional.of(pizzas), List.of(calabresa, semTamanho)));

        camarao.definirMeioAMeio(false);
        recusa(Motivo.MEIO_A_MEIO_NAO_COMBINAM, 409, frase.formatted("Camarão"),
                () -> MeioAMeio.regraDe(Optional.of(pizzas), dois));
        camarao.definirMeioAMeio(true);
        assertThat(MeioAMeio.regraDe(Optional.of(pizzas), dois)).isEqualTo(RegraDoMeioAMeio.MEDIA);
    }

    @Test
    @DisplayName("separa os que combinam: 'Grande' e 'GRANDE' ficam juntos; 'G' e a pizza sem Média, cada uma no seu")
    void separa_os_que_combinam() {
        Produto comG = pizza(pizzas.getId(), "Frango", "42.00", "15.00", "6.00", "Tamanho", "G");
        Produto semMedia = Produto.rascunho(LOJA, pizzas.getId(), "Gigante", Precos.reais("90.00"),
                ModoDeControle.QUALITATIVO, 0);
        semMedia.acrescentarGrupo(GrupoDeOpcoes.novo("Tamanho", 1, 1, 0, List.of(
                Opcao.nova("Grande", Precos.zero(), 0))));

        List<SaboresQueCombinam> conjuntos = MeioAMeio.separar(List.of(calabresa, comG, camarao, semMedia));

        assertThat(conjuntos.stream().map(c -> c.sabores().stream().map(Produto::getNome).toList()).toList())
                .isEqualTo(List.of(List.of("Calabresa", "Camarão"), List.of("Frango"), List.of("Gigante")));
        // A borda não entra: é opcional, e basta dizê-la em um dos sabores.
        assertThat(conjuntos.get(0).escolhas()).isEqualTo(
                List.of(new SaboresQueCombinam.EscolhaDaPizza("Tamanho", List.of("Média", "Grande"))));
        assertThat(MeioAMeio.separar(List.of())).isEmpty();
    }

    @Test
    @DisplayName("três sabores, ou o mesmo duas vezes, são recusados pela forma")
    void a_forma() {
        String frase = "o meio a meio leva dois sabores, e diferentes";
        UUID um = UUID.randomUUID();
        recusa(Motivo.MEIO_A_MEIO_SABORES, 400, frase, () -> MeioAMeio.exigirForma(List.of(um, um)));
        recusa(Motivo.MEIO_A_MEIO_SABORES, 400, frase,
                () -> MeioAMeio.exigirForma(List.of(um, UUID.randomUUID(), UUID.randomUUID())));
        MeioAMeio.exigirForma(List.of(um, UUID.randomUUID()));
    }

    @Test
    @DisplayName("no item comum nada muda: sem outros sabores, sem regra, e o preço do sabor sem o adicional")
    void item_comum() {
        LinhaCotada linha = cotar(calabresa, 1, "Grande", "Bacon");

        assertThat(linha.precoUnitario()).isEqualTo(Precos.reais("61.00"));
        assertThat(linha.precoDoSabor()).isEqualTo(Precos.reais("55.00"));
        assertThat(linha.outrosSabores()).isEmpty();
        assertThat(linha.regraDoMeioAMeio()).isEqualTo(null);
    }
}
