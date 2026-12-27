package com.deliveryplatform.merchant.integration;

import com.deliveryplatform.merchant.support.Infraestrutura;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * A {@code V11} (ADR-093), num esquema à parte: migra até a {@code V10}, grava os membros como estavam, e
 * migra até a {@code V11}. É a forma do {@code PermissaoDeLancarIT}, sem subir a aplicação: o que se prova é o SQL.
 *
 * <p>Que o fundador novo recebe a permissão, os testes que comparam com {@code Permissao.values()} já dizem.
 */
class PermissaoDeMarcarIT extends Infraestrutura {

    private static final String ESQUEMA = "prova_v11";

    private static final UUID LOJA = UUID.randomUUID();
    private static final UUID QUEM_ALTERA = UUID.randomUUID();
    private static final UUID QUEM_SO_VE = UUID.randomUUID();

    @BeforeAll
    static void migraAteAV10GravaOsMembrosEMigraAteAV11() throws SQLException {
        flyway("10").migrate();
        try (Connection c = conexao()) {
            executar(c, """
                    insert into estabelecimento (id, nome, documento, telefone, endereco_textual, bairro,
                        fuso_horario, tipo_de_operacao, desconto_de_retirada, fundo_maximo_de_troco,
                        aceita_pedido_sem_troco_disponivel, pausa_ativa)
                    values ('%s', 'Pizzaria', '12345678000195', '+5581987654321', 'Rua da Aurora, 10',
                        'Boa Vista', 'America/Recife', 'PRODUCAO', 0, 50, false, false)""".formatted(LOJA));
            gravarMembro(c, QUEM_ALTERA, "ATIVO", "VER_PRODUTO", "ALTERAR_PRODUTO");
            gravarMembro(c, QUEM_SO_VE, "ATIVO", "VER_PRODUTO", "CRIAR_PRODUTO");
        }
        flyway("11").migrate();
    }

    @Test
    @DisplayName("1 · quem altera produto ganha a de marcar, e mais nada")
    void quem_altera_ganha() throws SQLException {
        assertThat(permissoesDe(QUEM_ALTERA))
                .containsExactlyInAnyOrder("VER_PRODUTO", "ALTERAR_PRODUTO", "MARCAR_DISPONIBILIDADE");
    }

    @Test
    @DisplayName("2 · quem não altera produto não ganha nada")
    void quem_nao_altera_nao_ganha() throws SQLException {
        assertThat(permissoesDe(QUEM_SO_VE)).containsExactlyInAnyOrder("VER_PRODUTO", "CRIAR_PRODUTO");
    }

    // ── apoio ───────────────────────────────────────────────────────────────

    private static Flyway flyway(String alvo) {
        return Flyway.configure()
                .dataSource(POSTGRES.getJdbcUrl(), POSTGRES.getUsername(), POSTGRES.getPassword())
                .schemas(ESQUEMA)
                .defaultSchema(ESQUEMA)
                .locations("classpath:db/migration")
                .target(alvo)
                .load();
    }

    private static Connection conexao() throws SQLException {
        Connection c = DriverManager.getConnection(
                POSTGRES.getJdbcUrl(), POSTGRES.getUsername(), POSTGRES.getPassword());
        c.setSchema(ESQUEMA);
        return c;
    }

    private static void gravarMembro(Connection c, UUID id, String estado, String... permissoes)
            throws SQLException {
        executar(c, """
                insert into membro (id, usuario_id, estabelecimento_id, papel, estado, criado_em, alterado_em)
                values ('%s', '%s', '%s', 'COLABORADOR', '%s', now(), now())"""
                .formatted(id, UUID.randomUUID(), LOJA, estado));
        for (String permissao : permissoes) {
            executar(c, "insert into membro_permissao (membro_id, permissao) values ('%s', '%s')"
                    .formatted(id, permissao));
        }
    }

    private static void executar(Connection c, String sql) throws SQLException {
        try (var s = c.createStatement()) {
            s.executeUpdate(sql);
        }
    }

    private static List<String> permissoesDe(UUID membro) throws SQLException {
        List<String> lidas = new ArrayList<>();
        try (Connection c = conexao(); var s = c.createStatement();
             ResultSet r = s.executeQuery(
                     "select permissao from membro_permissao where membro_id = '" + membro + "'")) {
            while (r.next()) {
                lidas.add(r.getString(1));
            }
        }
        return lidas;
    }
}
