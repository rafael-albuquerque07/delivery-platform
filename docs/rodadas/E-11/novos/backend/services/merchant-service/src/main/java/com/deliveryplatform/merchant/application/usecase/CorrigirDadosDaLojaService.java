package com.deliveryplatform.merchant.application.usecase;

import com.deliveryplatform.merchant.application.exception.AcessoNegado;
import com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado.Motivo;
import com.deliveryplatform.merchant.application.port.in.CorrigirDadosDaLoja;
import com.deliveryplatform.merchant.application.port.out.EstabelecimentoRepositorio;
import com.deliveryplatform.merchant.application.port.out.MembroRepositorio;
import com.deliveryplatform.merchant.domain.model.Estabelecimento;
import com.deliveryplatform.merchant.domain.model.Identificacao;
import com.deliveryplatform.merchant.domain.model.Permissao;
import com.deliveryplatform.merchant.domain.model.Telefone;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado.recusando;

/**
 * O nome, o telefone, o endereço e o bairro, corrigidos juntos (ADR-092). No molde do
 * {@code DefinirPedidoMinimoService}: autoriza antes de buscar, e a recusa do domínio vira 400 num
 * ponto só.
 *
 * <p><b>Não publica nada.</b> O nome da loja é lido na hora por quem o mostra — a lista de lojas e a
 * página do convite —, e nenhum serviço guarda cópia dele.
 */
@Service
public class CorrigirDadosDaLojaService implements CorrigirDadosDaLoja {

    private final MembroRepositorio membros;
    private final EstabelecimentoRepositorio estabelecimentos;

    public CorrigirDadosDaLojaService(MembroRepositorio membros,
                                      EstabelecimentoRepositorio estabelecimentos) {
        this.membros = membros;
        this.estabelecimentos = estabelecimentos;
    }

    @Override
    @Transactional
    public Identificacao corrigir(UUID lojaId, UUID autorUsuarioId, DadosPedidos pedido) {
        membros.buscarPorUsuarioELoja(autorUsuarioId, lojaId)
                .filter(vinculo -> vinculo.pode(Permissao.CONFIGURAR_LOJA))
                .orElseThrow(AcessoNegado::new);

        Estabelecimento loja = estabelecimentos.buscarParaAlterar(lojaId).orElseThrow(AcessoNegado::new);

        Telefone telefone = recusando(Motivo.TELEFONE, () -> Telefone.de(pedido.telefone()));
        Estabelecimento corrigida = recusando(Motivo.TEXTO_OBRIGATORIO, () -> loja.comDados(
                pedido.nome(), telefone, pedido.enderecoTextual(), pedido.bairro()));
        return estabelecimentos.salvar(corrigida).getIdentificacao();
    }
}
