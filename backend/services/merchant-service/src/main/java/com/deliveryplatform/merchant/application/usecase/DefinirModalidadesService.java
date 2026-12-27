package com.deliveryplatform.merchant.application.usecase;

import com.deliveryplatform.merchant.application.exception.AcessoNegado;
import com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado.Motivo;
import com.deliveryplatform.merchant.application.port.in.DefinirModalidades;
import com.deliveryplatform.merchant.application.port.out.EstabelecimentoRepositorio;
import com.deliveryplatform.merchant.application.port.out.MembroRepositorio;
import com.deliveryplatform.merchant.domain.model.Estabelecimento;
import com.deliveryplatform.merchant.domain.model.MetodoPagamento;
import com.deliveryplatform.merchant.domain.model.Modalidade;
import com.deliveryplatform.merchant.domain.model.Operacao;
import com.deliveryplatform.merchant.domain.model.Permissao;
import com.deliveryplatform.merchant.domain.model.TipoDeOperacao;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado.recusando;

/**
 * O tipo de operação e a matriz de modalidades e formas de pagar, substituídos inteiros (ADR-092). O que
 * acontece com o mínimo e o desconto é do {@code Operacao.comModalidades}; aqui só se troca a recusa da
 * M12 pela frase do cadastro.
 *
 * <p><b>Não publica nada:</b> o {@code ConfiguracaoOperacionalAlteradaV1} espera o primeiro consumidor
 * que precise de cópia local (ADR-087).
 */
@Service
public class DefinirModalidadesService implements DefinirModalidades {

    private final MembroRepositorio membros;
    private final EstabelecimentoRepositorio estabelecimentos;

    public DefinirModalidadesService(MembroRepositorio membros,
                                     EstabelecimentoRepositorio estabelecimentos) {
        this.membros = membros;
        this.estabelecimentos = estabelecimentos;
    }

    @Override
    @Transactional
    public Operacao definir(UUID lojaId, UUID autorUsuarioId, TipoDeOperacao tipo,
                            Map<Modalidade, Set<MetodoPagamento>> metodosPorModalidade) {
        membros.buscarPorUsuarioELoja(autorUsuarioId, lojaId)
                .filter(vinculo -> vinculo.pode(Permissao.CONFIGURAR_LOJA))
                .orElseThrow(AcessoNegado::new);

        Estabelecimento loja = estabelecimentos.buscarParaAlterar(lojaId).orElseThrow(AcessoNegado::new);

        Estabelecimento alterada = recusando(Motivo.MODALIDADE_SEM_FORMA_DE_PAGAR,
                () -> loja.comModalidades(tipo, metodosPorModalidade));
        return estabelecimentos.salvar(alterada).getOperacao();
    }
}
