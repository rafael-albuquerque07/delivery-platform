package com.deliveryplatform.catalog.domain.model;

import com.deliveryplatform.catalog.domain.exception.RegraDoCatalogoViolada;
import com.deliveryplatform.catalog.domain.exception.RegraDoCatalogoViolada.Motivo;
import com.deliveryplatform.catalog.domain.model.SaboresQueCombinam.EscolhaDaPizza;
import com.deliveryplatform.valuetypes.Money;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * A pizza de dois sabores (ADR-094): se os dois combinam, e quanto ela custa. Não é agregado — são dois
 * {@link Produto}, cada um com as próprias regras, e a {@link Categoria} que diz como se misturam.
 *
 * <h2>O que é da pizza inteira, e o que é de uma metade</h2>
 *
 * <p>Sai do que o grupo já diz, sem campo novo: <b>grupo de escolha única vale para a pizza inteira</b> — não
 * há meia Grande, nem duas bordas —, e grupo de várias escolhas vale por metade. O grupo e a opção de um
 * sabor se casam com os do outro <b>pelo nome</b>, porque cada produto tem os seus ids.
 *
 * <h2>A conta</h2>
 *
 * <ol>
 *   <li>o preço de cada sabor é a base com as escolhas obrigatórias — a calabresa Grande inteira;</li>
 *   <li>a regra da seção faz deles um preço só: a média, ou o mais caro;</li>
 *   <li>o adicional soma <b>inteiro, uma vez</b>: o bacon numa metade custa o bacon, e o mesmo bacon nas duas
 *       também. <b>O da escolha única vale o maior preço</b> entre os sabores que têm a opção, dito num sabor ou
 *       nos dois: a borda é da pizza (E-14);</li>
 *   <li>o acréscimo negativo de um adicional vale <b>pela parte dele</b>: tirar o queijo de meia pizza desconta
 *       meio queijo. <b>O da escolha única vale inteiro</b>, dito num sabor ou nos dois: "sem borda" é da
 *       pizza, e cada sabor que tem a opção desconta a parte dele.</li>
 * </ol>
 *
 * <p><b>O preço é sempre maior que zero</b>, e é o quarto item que garante: a C2 vale para cada sabor sozinho,
 * com os descontos <b>dele</b>, e nenhum sabor desconta mais do que a parte dele.
 */
public final class MeioAMeio {

    /** Quantos sabores uma pizza leva. O resto desta classe não conta com o dois. */
    public static final int SABORES = 2;

    private MeioAMeio() {
    }

    /**
     * A forma do pedido: dois sabores, e diferentes. É erro de quem chama (400), e se confere antes de olhar
     * o cardápio.
     */
    public static void exigirForma(List<UUID> produtos) {
        if (produtos.size() > SABORES || Set.copyOf(produtos).size() < produtos.size()) {
            throw new RegraDoCatalogoViolada(Motivo.MEIO_A_MEIO_SABORES,
                    "meio a meio com " + produtos.size() + " sabores, ou com sabor repetido");
        }
    }

    /**
     * A regra com que estes sabores se misturam. Recusa quando não se misturam: seção que não aceita, seções
     * diferentes, sabor que o lojista tirou da mistura, ou grupos obrigatórios que não existem nos dois — sem
     * o "Tamanho" num deles, não há como saber que os dois são da Grande.
     *
     * <p>É recusa de estado (409): quem escolheu os dois viu um cardápio que os oferecia juntos.
     *
     * @param secao a seção do primeiro sabor, se ela existe nesta loja
     */
    public static RegraDoMeioAMeio regraDe(Optional<Categoria> secao, List<Produto> sabores) {
        Produto primeiro = sabores.get(0);
        for (Produto outro : sabores) {
            boolean combina = secao.map(Categoria::getMeioAMeio).isPresent()
                    && outro.getCategoriaId().equals(primeiro.getCategoriaId())
                    && outro.aceitaMeioAMeio()
                    && obrigatoriosDaPizza(outro).equals(obrigatoriosDaPizza(primeiro));
            if (!combina) {
                throw naoCombinam(sabores);
            }
        }
        return secao.orElseThrow().getMeioAMeio();
    }

    /**
     * Separa os sabores em conjuntos que combinam em qualquer tamanho, na ordem em que vieram. Um conjunto só é
     * a seção em ordem; dois são o aviso de que "Grande" e "G" não se casam, antes de o cliente descobrir.
     *
     * <p>Dois sabores de conjuntos diferentes ainda podem combinar <b>num</b> tamanho que os dois tenham.
     */
    public static List<SaboresQueCombinam> separar(List<Produto> sabores) {
        Map<Map<String, Set<String>>, List<Produto>> porEscolhas = new LinkedHashMap<>();
        for (Produto sabor : sabores) {
            Map<String, Set<String>> escolhas = gruposDaPizza(sabor).collect(Collectors.toMap(
                    grupo -> chave(grupo.nome()),
                    grupo -> grupo.opcoes().stream().map(o -> chave(o.nome())).collect(Collectors.toSet()),
                    (um, outro) -> um));
            porEscolhas.computeIfAbsent(escolhas, nova -> new ArrayList<>()).add(sabor);
        }
        return porEscolhas.values().stream()
                .map(conjunto -> new SaboresQueCombinam(conjunto, gruposDaPizza(conjunto.get(0))
                        .map(grupo -> new EscolhaDaPizza(grupo.nome(),
                                grupo.opcoes().stream().map(Opcao::nome).toList()))
                        .toList()))
                .toList();
    }

    /**
     * Junta os sabores já cotados num item só. Cada linha vem de {@link Produto#cotar}, que conferiu a escolha
     * e a disponibilidade dela; aqui se confere o que só existe entre as duas.
     */
    public static LinhaCotada juntar(RegraDoMeioAMeio regra, List<Produto> sabores, List<LinhaCotada> cotados) {
        exigirMesmaEscolhaDaPizza(sabores, cotados);

        Money preco = regra.precoDe(cotados.stream().map(LinhaCotada::precoDoSabor).toList());
        Map<String, Money> adicionais = new HashMap<>();
        List<Money> descontos = new ArrayList<>();
        for (int i = 0; i < sabores.size(); i++) {
            Money desconto = Money.ZERO;
            for (Adicional adicional : adicionaisDe(sabores, cotados, i)) {
                if (adicional.acrescimo().ehNegativo()) {
                    desconto = desconto.mais(adicional.acrescimo());
                } else {
                    // O mesmo adicional nos dois sabores é um só. Com preços diferentes, vale o maior.
                    adicionais.merge(adicional.chave(), adicional.acrescimo(),
                            (um, outro) -> um.maiorQue(outro) ? um : outro);
                }
            }
            descontos.add(desconto);
        }
        for (Money adicional : adicionais.values()) {
            preco = preco.mais(adicional);
        }
        preco = preco.mais(RegraDoMeioAMeio.parteDe(descontos));

        LinhaCotada primeira = cotados.get(0);
        return new LinhaCotada(primeira.produtoId(), primeira.nomeDoProduto(), primeira.precoBase(),
                primeira.opcoes(), primeira.precoDoSabor(), preco, primeira.quantidade(),
                preco.vezes(primeira.quantidade()), primeira.modoDeControle(),
                cotados.stream().skip(1).map(SaborCotado::de).toList(), regra);
    }

    /** Uma escolha que não é obrigatória, com o preço que ela tem num dos sabores. */
    private record Adicional(String chave, Money acrescimo) {

        static Adicional de(String grupo, String opcao, Money acrescimo) {
            return new Adicional(MeioAMeio.chave(grupo) + "/" + MeioAMeio.chave(opcao), acrescimo);
        }
    }

    /**
     * Os adicionais que contam para este sabor: os que ele disse e, da pizza inteira, os que só o outro disse —
     * a opção de mesmo nome <b>dele</b>, com o preço dele. Sem isto, a mesma pizza teria dois preços, conforme
     * onde se marcou. O sabor que não tem a opção não entra com nada, e é o que mantém o preço maior que zero.
     *
     * <p>Conta o preço, e não a disponibilidade: a borda que acabou só no outro sabor não muda o valor desta.
     */
    private static List<Adicional> adicionaisDe(List<Produto> sabores, List<LinhaCotada> cotados, int este) {
        List<Adicional> adicionais = new ArrayList<>();
        Set<String> ditos = new HashSet<>();
        for (OpcaoCotada opcao : cotados.get(este).opcoes()) {
            ditos.add(chave(opcao.nomeDoGrupo()));
            if (!grupoDe(sabores.get(este), opcao).obrigatorio()) {
                adicionais.add(Adicional.de(opcao.nomeDoGrupo(), opcao.nomeDaOpcao(), opcao.acrescimo()));
            }
        }
        for (int i = 0; i < sabores.size(); i++) {
            for (OpcaoCotada opcao : cotados.get(i).opcoes()) {
                GrupoDeOpcoes grupo = grupoDe(sabores.get(i), opcao);
                if (i == este || grupo.obrigatorio() || !daPizzaInteira(grupo)
                        || !ditos.add(chave(opcao.nomeDoGrupo()))) {
                    continue;
                }
                opcaoDaPizza(sabores.get(este), opcao.nomeDoGrupo(), opcao.nomeDaOpcao()).ifPresent(dele ->
                        adicionais.add(Adicional.de(opcao.nomeDoGrupo(), opcao.nomeDaOpcao(), dele.acrescimo())));
            }
        }
        return adicionais;
    }

    /** A opção deste sabor com este nome, num grupo de escolha única com este nome. */
    private static Optional<Opcao> opcaoDaPizza(Produto sabor, String grupo, String opcao) {
        return sabor.getGruposDeOpcoes().stream()
                .filter(MeioAMeio::daPizzaInteira)
                .filter(g -> chave(g.nome()).equals(chave(grupo)))
                .flatMap(g -> g.opcoes().stream())
                .filter(o -> chave(o.nome()).equals(chave(opcao)))
                .findFirst();
    }

    /**
     * No grupo de escolha única que os dois têm, a escolha é a mesma: Grande com Grande, uma borda só. No
     * opcional, escolher num sabor e não no outro vale — é a borda da pizza, dita uma vez.
     *
     * <p>Escolhas diferentes são erro de quem chama (400). <b>Menos num caso:</b> no grupo obrigatório, se um dos
     * sabores não tem a opção escolhida no outro, não havia escolha certa a fazer — eles não se combinam nesse
     * tamanho, e é recusa de estado (409).
     */
    private static void exigirMesmaEscolhaDaPizza(List<Produto> sabores, List<LinhaCotada> cotados) {
        Map<String, OpcaoCotada> escolhaDaPizza = new HashMap<>();
        for (int i = 0; i < sabores.size(); i++) {
            for (OpcaoCotada opcao : cotados.get(i).opcoes()) {
                GrupoDeOpcoes grupo = grupoDe(sabores.get(i), opcao);
                if (!daPizzaInteira(grupo)) {
                    continue;
                }
                OpcaoCotada antes = escolhaDaPizza.putIfAbsent(chave(opcao.nomeDoGrupo()), opcao);
                if (antes != null && !chave(antes.nomeDaOpcao()).equals(chave(opcao.nomeDaOpcao()))) {
                    if (grupo.obrigatorio() && !(todosTem(sabores, antes) && todosTem(sabores, opcao))) {
                        throw naoCombinam(sabores);
                    }
                    throw new RegraDoCatalogoViolada(Motivo.MEIO_A_MEIO_ESCOLHA_DIFERENTE,
                            "meio a meio: escolhas diferentes no grupo " + opcao.nomeDoGrupo(),
                            opcao.nomeDoGrupo());
                }
            }
        }
    }

    private static boolean todosTem(List<Produto> sabores, OpcaoCotada opcao) {
        return sabores.stream()
                .allMatch(sabor -> opcaoDaPizza(sabor, opcao.nomeDoGrupo(), opcao.nomeDaOpcao()).isPresent());
    }

    private static RegraDoCatalogoViolada naoCombinam(List<Produto> sabores) {
        return new RegraDoCatalogoViolada(Motivo.MEIO_A_MEIO_NAO_COMBINAM,
                "meio a meio: os sabores não combinam",
                sabores.stream().map(Produto::getNome).toArray(String[]::new));
    }

    private static boolean daPizzaInteira(GrupoDeOpcoes grupo) {
        return grupo.maxEscolhas() == 1;
    }

    private static Set<String> obrigatoriosDaPizza(Produto produto) {
        return gruposDaPizza(produto).map(grupo -> chave(grupo.nome())).collect(Collectors.toSet());
    }

    /** Os obrigatórios de escolha única: o que toda pizza tem de dizer uma vez, como o tamanho. */
    private static Stream<GrupoDeOpcoes> gruposDaPizza(Produto produto) {
        return produto.getGruposDeOpcoes().stream()
                .filter(GrupoDeOpcoes::obrigatorio)
                .filter(MeioAMeio::daPizzaInteira);
    }

    private static GrupoDeOpcoes grupoDe(Produto produto, OpcaoCotada opcao) {
        return produto.getGruposDeOpcoes().stream()
                .filter(g -> g.opcoes().stream().anyMatch(o -> o.id().equals(opcao.opcaoId())))
                .findFirst()
                .orElseThrow(() -> RegraDoCatalogoViolada.integridade("opção cotada sem grupo"));
    }

    private static String chave(String nome) {
        return Textos.comparavel(nome);
    }
}
