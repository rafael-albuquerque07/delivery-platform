package com.deliveryplatform.merchant.integration;

import com.deliveryplatform.merchant.application.port.out.EstabelecimentoRepositorio;
import com.deliveryplatform.merchant.domain.model.MetodoPagamento;
import com.deliveryplatform.merchant.domain.model.Modalidade;
import com.deliveryplatform.merchant.domain.model.TipoDeOperacao;
import com.deliveryplatform.merchant.support.Infraestrutura;
import com.deliveryplatform.merchant.support.LojaDeTeste;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.transaction.IllegalTransactionStateException;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Duas alterações da mesma loja ao mesmo tempo (ADR-092). A loja aceita entrega e retirada; uma aba
 * deixa só a entrega, a outra deixa só a retirada.
 *
 * <p><b>Sem o cadeado do {@code buscarParaAlterar}, a loja fica sem modalidade nenhuma</b> e não se lê
 * mais: cada transação partiu das duas modalidades e apagou a que não queria, e as duas apagaram. O
 * agregado recusa a M12 na volta do banco, e todo {@code GET} daquela loja vira 500.
 *
 * <p>A ordem é forçada, e não sorteada: a primeira transação só grava depois de a segunda ter lido — ou
 * de dois segundos, que é o que acontece quando o cadeado segura a segunda. O tempo não decide o
 * resultado, só a espera. Como no {@code SaidaConcorrenteIT}, as transações confirmam de verdade.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@TestPropertySource(properties = {
        "delivery.outbox.habilitado=false",
        "delivery.expediente.varredura-habilitada=false"})
class AlteracaoConcorrenteIT extends Infraestrutura {

    /**
     * As formas de pagar de cada lado são as que a pizzaria já tem: assim cada transação só <b>apaga</b>
     * as linhas da modalidade que tira, e nenhuma insere uma linha que esconderia o estrago.
     */
    private static final Map<Modalidade, Set<MetodoPagamento>> SO_ENTREGA =
            soA(Modalidade.ENTREGA);
    private static final Map<Modalidade, Set<MetodoPagamento>> SO_RETIRADA =
            soA(Modalidade.RETIRADA);

    private static Map<Modalidade, Set<MetodoPagamento>> soA(Modalidade modalidade) {
        return Map.of(modalidade, LojaDeTeste.operacao().metodosDe(modalidade));
    }

    @Autowired
    private EstabelecimentoRepositorio lojas;

    private TransactionTemplate tx;

    @Autowired
    void montarOTemplate(PlatformTransactionManager gerenciador) {
        this.tx = new TransactionTemplate(gerenciador);
    }

    @Test
    @DisplayName("duas alterações simultâneas entram em fila: a segunda parte do que a primeira gravou")
    void a_segunda_parte_do_que_a_primeira_gravou() throws Exception {
        UUID loja = lojas.salvar(LojaDeTeste.pizzaria()).getId();
        CountDownLatch primeiraLeu = new CountDownLatch(1);
        CountDownLatch segundaLeu = new CountDownLatch(1);
        CountDownLatch primeiraConfirmou = new CountDownLatch(1);
        ExecutorService duas = Executors.newFixedThreadPool(2);

        try {
            Future<?> primeira = duas.submit(() -> {
                tx.executeWithoutResult(status -> {
                    var lida = lojas.buscarParaAlterar(loja).orElseThrow();
                    primeiraLeu.countDown();
                    esperar(segundaLeu, 2);
                    lojas.salvar(lida.comModalidades(TipoDeOperacao.PRODUCAO, SO_ENTREGA));
                });
                primeiraConfirmou.countDown();
            });
            Future<?> segunda = duas.submit(() -> {
                esperar(primeiraLeu, 10);
                tx.executeWithoutResult(status -> {
                    var lida = lojas.buscarParaAlterar(loja).orElseThrow();
                    segundaLeu.countDown();
                    esperar(primeiraConfirmou, 10);
                    lojas.salvar(lida.comModalidades(TipoDeOperacao.PRODUCAO, SO_RETIRADA));
                });
            });

            primeira.get(30, TimeUnit.SECONDS);
            segunda.get(30, TimeUnit.SECONDS);
        } finally {
            duas.shutdownNow();
        }

        assertThat(lojas.buscarPorId(loja).orElseThrow().getOperacao().modalidadesAceitas())
                .as("a loja continua legível, e vale a última que gravou")
                .containsExactly(Modalidade.RETIRADA);
    }

    @Test
    @DisplayName("sem transação aberta, buscar para alterar falha alto — o cadeado morreria antes da escrita")
    void exige_transacao() {
        UUID loja = lojas.salvar(LojaDeTeste.pizzaria()).getId();

        assertThatThrownBy(() -> lojas.buscarParaAlterar(loja))
                .isInstanceOf(IllegalTransactionStateException.class);
    }

    private static void esperar(CountDownLatch sinal, int segundos) {
        try {
            sinal.await(segundos, TimeUnit.SECONDS);
        } catch (InterruptedException interrompida) {
            Thread.currentThread().interrupt();
        }
    }
}
