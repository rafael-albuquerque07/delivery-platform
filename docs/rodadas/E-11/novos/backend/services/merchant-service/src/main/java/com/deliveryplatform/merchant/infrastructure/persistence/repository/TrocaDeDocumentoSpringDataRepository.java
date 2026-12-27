package com.deliveryplatform.merchant.infrastructure.persistence.repository;

import com.deliveryplatform.merchant.infrastructure.persistence.entity.TrocaDeDocumentoJpaEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

/** Pacote-privada, como as outras: quem sai do pacote é a porta {@code TrocaDeDocumentoRepositorio}. */
interface TrocaDeDocumentoSpringDataRepository extends JpaRepository<TrocaDeDocumentoJpaEntity, UUID> {

    List<TrocaDeDocumentoJpaEntity> findByEstabelecimentoIdOrderByTrocadoEmDesc(UUID estabelecimentoId);
}
