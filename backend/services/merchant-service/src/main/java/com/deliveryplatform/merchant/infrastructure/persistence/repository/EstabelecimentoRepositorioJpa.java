package com.deliveryplatform.merchant.infrastructure.persistence.repository;

import com.deliveryplatform.merchant.application.port.out.EstabelecimentoRepositorio;
import com.deliveryplatform.merchant.domain.model.Estabelecimento;
import com.deliveryplatform.merchant.infrastructure.persistence.mapper.EstabelecimentoJpaMapper;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class EstabelecimentoRepositorioJpa implements EstabelecimentoRepositorio {

    private final EstabelecimentoSpringDataRepository springDataRepository;
    private final EstabelecimentoJpaMapper mapper;

    public EstabelecimentoRepositorioJpa(
            EstabelecimentoSpringDataRepository springDataRepository, EstabelecimentoJpaMapper mapper) {
        this.springDataRepository = springDataRepository;
        this.mapper = mapper;
    }

    @Override
    public Estabelecimento salvar(Estabelecimento estabelecimento) {
        var salvo = springDataRepository.save(mapper.paraEntidade(estabelecimento));
        return mapper.paraDominio(salvo);
    }

    @Override
    public Optional<Estabelecimento> buscarPorId(UUID id) {
        return springDataRepository.findById(id).map(mapper::paraDominio);
    }

    /**
     * Cadeado primeiro, leitura depois, na mesma forma do {@code MembroRepositorioJpa}: lida antes do
     * cadeado, a loja seria um retrato vencido. {@code MANDATORY} pelo motivo de lá.
     */
    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public Optional<Estabelecimento> buscarParaAlterar(UUID id) {
        return springDataRepository.travar(id).flatMap(this::buscarPorId);
    }

    @Override
    public List<Estabelecimento> todos() {
        return springDataRepository.findAll().stream().map(mapper::paraDominio).toList();
    }
}
