package com.deliveryplatform.merchant.application.usecase;

import com.deliveryplatform.merchant.application.exception.AcessoNegado;
import com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado.Motivo;
import com.deliveryplatform.merchant.application.port.in.DefinirPoliticaDeTroco;
import com.deliveryplatform.merchant.application.port.out.EstabelecimentoRepositorio;
import com.deliveryplatform.merchant.application.port.out.MembroRepositorio;
import com.deliveryplatform.merchant.domain.model.Estabelecimento;
import com.deliveryplatform.merchant.domain.model.Permissao;
import com.deliveryplatform.merchant.domain.model.PoliticaDeTroco;
import com.deliveryplatform.valuetypes.Money;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

import static com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado.recusando;

/**
 * A política de troco, substituída inteira (ADR-092). Quem recusa o fundo negativo é o construtor da
 * {@code PoliticaDeTroco}. Não publica nada: a T01 a lê na hora, pelas condições do pedido (ADR-087).
 */
@Service
public class DefinirPoliticaDeTrocoService implements DefinirPoliticaDeTroco {

    private final MembroRepositorio membros;
    private final EstabelecimentoRepositorio estabelecimentos;

    public DefinirPoliticaDeTrocoService(MembroRepositorio membros,
                                         EstabelecimentoRepositorio estabelecimentos) {
        this.membros = membros;
        this.estabelecimentos = estabelecimentos;
    }

    @Override
    @Transactional
    public PoliticaDeTroco definir(UUID lojaId, UUID autorUsuarioId, BigDecimal fundoMaximoDeTroco,
                                   boolean aceitaPedidoSemTrocoDisponivel) {
        membros.buscarPorUsuarioELoja(autorUsuarioId, lojaId)
                .filter(vinculo -> vinculo.pode(Permissao.CONFIGURAR_LOJA))
                .orElseThrow(AcessoNegado::new);

        Estabelecimento loja = estabelecimentos.buscarParaAlterar(lojaId).orElseThrow(AcessoNegado::new);

        PoliticaDeTroco politica = recusando(Motivo.FUNDO_DE_TROCO_NEGATIVO, () -> new PoliticaDeTroco(
                Money.de(fundoMaximoDeTroco), aceitaPedidoSemTrocoDisponivel));
        return estabelecimentos.salvar(loja.comPoliticaDeTroco(politica)).getPoliticaDeTroco();
    }
}
