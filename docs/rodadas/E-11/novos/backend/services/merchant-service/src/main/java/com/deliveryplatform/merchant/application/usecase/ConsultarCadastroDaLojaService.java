package com.deliveryplatform.merchant.application.usecase;

import com.deliveryplatform.merchant.application.exception.AcessoNegado;
import com.deliveryplatform.merchant.application.port.in.ConsultarCadastroDaLoja;
import com.deliveryplatform.merchant.application.port.out.EstabelecimentoRepositorio;
import com.deliveryplatform.merchant.application.port.out.MembroRepositorio;
import com.deliveryplatform.merchant.domain.model.Estabelecimento;
import com.deliveryplatform.merchant.domain.model.Permissao;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * A leitura do que o cadastro gravou (ADR-092), no molde do {@code ConsultarOperacaoService}:
 * <b>autoriza antes de buscar</b>, com a permissão da escrita; sem ela é o 403 único (M7), loja que não
 * existe inclusive.
 */
@Service
public class ConsultarCadastroDaLojaService implements ConsultarCadastroDaLoja {

    private final MembroRepositorio membros;
    private final EstabelecimentoRepositorio estabelecimentos;

    public ConsultarCadastroDaLojaService(MembroRepositorio membros,
                                          EstabelecimentoRepositorio estabelecimentos) {
        this.membros = membros;
        this.estabelecimentos = estabelecimentos;
    }

    @Override
    public Estabelecimento daLoja(UUID lojaId, UUID autorUsuarioId) {
        membros.buscarPorUsuarioELoja(autorUsuarioId, lojaId)
                .filter(vinculo -> vinculo.pode(Permissao.CONFIGURAR_LOJA))
                .orElseThrow(AcessoNegado::new);

        return estabelecimentos.buscarPorId(lojaId).orElseThrow(AcessoNegado::new);
    }
}
