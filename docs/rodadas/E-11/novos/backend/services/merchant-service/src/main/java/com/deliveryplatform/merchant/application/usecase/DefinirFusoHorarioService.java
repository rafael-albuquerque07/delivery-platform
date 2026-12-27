package com.deliveryplatform.merchant.application.usecase;

import com.deliveryplatform.merchant.application.exception.AcessoNegado;
import com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado.Motivo;
import com.deliveryplatform.merchant.application.port.in.DefinirFusoHorario;
import com.deliveryplatform.merchant.application.port.out.EstabelecimentoRepositorio;
import com.deliveryplatform.merchant.application.port.out.MembroRepositorio;
import com.deliveryplatform.merchant.domain.model.Estabelecimento;
import com.deliveryplatform.merchant.domain.model.FusoHorario;
import com.deliveryplatform.merchant.domain.model.Permissao;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.UUID;

import static com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado.recusando;

/**
 * O fuso da loja (ADR-092). A regra — só fora do horário de funcionamento — é do
 * {@code Estabelecimento}, e aqui só entra o relógio. A recusa dela não é traduzida: é
 * {@code FusoComALojaNoHorario}, do domínio, e o tratador a responde com 409.
 *
 * <p><b>Não publica nada.</b> O próximo expediente abre pela varredura, que lê o fuso da loja a cada
 * passada (ADR-046).
 */
@Service
public class DefinirFusoHorarioService implements DefinirFusoHorario {

    private final MembroRepositorio membros;
    private final EstabelecimentoRepositorio estabelecimentos;
    private final Clock relogio;

    public DefinirFusoHorarioService(MembroRepositorio membros,
                                     EstabelecimentoRepositorio estabelecimentos,
                                     Clock relogio) {
        this.membros = membros;
        this.estabelecimentos = estabelecimentos;
        this.relogio = relogio;
    }

    @Override
    @Transactional
    public FusoHorario definir(UUID lojaId, UUID autorUsuarioId, String fusoHorario) {
        membros.buscarPorUsuarioELoja(autorUsuarioId, lojaId)
                .filter(vinculo -> vinculo.pode(Permissao.CONFIGURAR_LOJA))
                .orElseThrow(AcessoNegado::new);

        Estabelecimento loja = estabelecimentos.buscarParaAlterar(lojaId).orElseThrow(AcessoNegado::new);

        FusoHorario novo = recusando(Motivo.FUSO_HORARIO, () -> FusoHorario.de(fusoHorario));
        return estabelecimentos.salvar(loja.comFusoHorario(novo, relogio.instant()))
                .getIdentificacao().fusoHorario();
    }
}
