package com.deliveryplatform.merchant.application.usecase;

import com.deliveryplatform.merchant.application.exception.AcessoNegado;
import com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado.Motivo;
import com.deliveryplatform.merchant.application.port.in.CorrigirDocumento;
import com.deliveryplatform.merchant.application.port.out.EstabelecimentoRepositorio;
import com.deliveryplatform.merchant.application.port.out.MembroRepositorio;
import com.deliveryplatform.merchant.application.port.out.TrocaDeDocumentoRepositorio;
import com.deliveryplatform.merchant.domain.model.Documento;
import com.deliveryplatform.merchant.domain.model.Estabelecimento;
import com.deliveryplatform.merchant.domain.model.Membro;
import com.deliveryplatform.merchant.domain.model.Permissao;
import com.deliveryplatform.merchant.domain.model.TrocaDeDocumento;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

import static com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado.recusando;

/**
 * O documento da loja (ADR-092): só o administrador lê e troca, e a troca deixa histórico na mesma
 * transação.
 *
 * <p><b>Por que o papel, se a autorização é por permissão.</b> A {@code CONFIGURAR_LOJA} continua
 * exigida; o papel <b>estreita</b>. O documento faz parte do cadastro contra o qual a titularidade
 * se confere, e a recuperação promove a administrador (ADR-029 §3 e §4). Sozinho ele não prova nada,
 * porque é público; mas um colaborador que o trocasse pelo próprio faria o cadastro bater com ele.
 * Impedir escalada é a função do papel
 * ({@code estabelecimento.md} §2).
 *
 * <p>Quem tem a permissão e não é administrador recebe o mesmo 403 (M7).
 *
 * <p><b>O mesmo documento não é troca:</b> não grava nada, e não entra no histórico.
 */
@Service
public class CorrigirDocumentoService implements CorrigirDocumento {

    private final MembroRepositorio membros;
    private final EstabelecimentoRepositorio estabelecimentos;
    private final TrocaDeDocumentoRepositorio trocas;
    private final Clock relogio;

    public CorrigirDocumentoService(MembroRepositorio membros,
                                    EstabelecimentoRepositorio estabelecimentos,
                                    TrocaDeDocumentoRepositorio trocas,
                                    Clock relogio) {
        this.membros = membros;
        this.estabelecimentos = estabelecimentos;
        this.trocas = trocas;
        this.relogio = relogio;
    }

    @Override
    @Transactional(readOnly = true)
    public DocumentoDaLoja daLoja(UUID lojaId, UUID autorUsuarioId) {
        exigirAdministrador(lojaId, autorUsuarioId);

        return estabelecimentos.buscarPorId(lojaId)
                .map(this::comHistorico)
                .orElseThrow(AcessoNegado::new);
    }

    @Override
    @Transactional
    public DocumentoDaLoja corrigir(UUID lojaId, UUID autorUsuarioId, String documento) {
        exigirAdministrador(lojaId, autorUsuarioId);

        Estabelecimento loja = estabelecimentos.buscarParaAlterar(lojaId).orElseThrow(AcessoNegado::new);

        Documento novo = recusando(Motivo.DOCUMENTO, () -> new Documento(documento));
        Documento anterior = loja.getIdentificacao().documento();
        if (novo.equals(anterior)) {
            return comHistorico(loja);
        }

        Estabelecimento corrigida = estabelecimentos.salvar(loja.comDocumento(novo));
        // Microssegundos: é a precisão do timestamptz, como no cadastro da loja.
        trocas.registrar(new TrocaDeDocumento(UUID.randomUUID(), lojaId, anterior, autorUsuarioId,
                relogio.instant().truncatedTo(ChronoUnit.MICROS)));
        return comHistorico(corrigida);
    }

    private void exigirAdministrador(UUID lojaId, UUID autorUsuarioId) {
        membros.buscarPorUsuarioELoja(autorUsuarioId, lojaId)
                .filter(Membro::ehAdministradorAtivo)
                .filter(vinculo -> vinculo.pode(Permissao.CONFIGURAR_LOJA))
                .orElseThrow(AcessoNegado::new);
    }

    private DocumentoDaLoja comHistorico(Estabelecimento loja) {
        return new DocumentoDaLoja(loja.getIdentificacao().documento(), trocas.daLoja(loja.getId()));
    }
}
