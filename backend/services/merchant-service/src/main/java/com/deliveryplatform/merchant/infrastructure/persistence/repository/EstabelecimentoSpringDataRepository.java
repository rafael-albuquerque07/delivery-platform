package com.deliveryplatform.merchant.infrastructure.persistence.repository;

import com.deliveryplatform.merchant.infrastructure.persistence.entity.EstabelecimentoJpaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

/**
 * Pacote-privada, como a do {@code identity-service}: quem sai do pacote é a
 * porta {@code EstabelecimentoRepositorio}, e um {@code JpaRepository} exposto
 * seria um segundo caminho para o banco, sem passar pelo mapper.
 */
interface EstabelecimentoSpringDataRepository extends JpaRepository<EstabelecimentoJpaEntity, UUID> {

    /**
     * O cadeado da linha da loja, em SQL nativo pelas duas razões do
     * {@code MembroSpringDataRepository#travarEstabelecimento} — e é <b>a mesma linha</b>: alterar a
     * loja e alterar a equipe dela esperam uma pela outra.
     */
    @Query(value = "select id from estabelecimento where id = :id for update", nativeQuery = true)
    Optional<UUID> travar(@Param("id") UUID id);
}
