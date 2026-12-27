package com.deliveryplatform.merchant.infrastructure.persistence.repository;

import com.deliveryplatform.merchant.application.port.out.TrocaDeDocumentoRepositorio;
import com.deliveryplatform.merchant.domain.model.TrocaDeDocumento;
import com.deliveryplatform.merchant.infrastructure.persistence.entity.TrocaDeDocumentoJpaEntity;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Repository
public class TrocaDeDocumentoRepositorioJpa implements TrocaDeDocumentoRepositorio {

    private final TrocaDeDocumentoSpringDataRepository springDataRepository;

    public TrocaDeDocumentoRepositorioJpa(TrocaDeDocumentoSpringDataRepository springDataRepository) {
        this.springDataRepository = springDataRepository;
    }

    /**
     * {@code MANDATORY}: a linha do histórico e o documento novo confirmam juntos. Numa transação
     * própria, sobraria histórico de uma troca que não aconteceu — ou, pior, troca sem histórico.
     */
    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public void registrar(TrocaDeDocumento troca) {
        springDataRepository.save(new TrocaDeDocumentoJpaEntity(troca));
    }

    @Override
    public List<TrocaDeDocumento> daLoja(UUID estabelecimentoId) {
        return springDataRepository.findByEstabelecimentoIdOrderByTrocadoEmDesc(estabelecimentoId)
                .stream()
                .map(TrocaDeDocumentoJpaEntity::paraDominio)
                .toList();
    }
}
