-- O histórico do documento da loja (ADR-092).
--
-- O documento faz parte do cadastro contra o qual a titularidade se confere (ADR-029
-- §3). Sozinho não prova nada, porque é público; mas quem o troca muda aquilo com que o
-- documento do titular tem de bater. Por isso a troca deixa rastro — o que saiu, quem
-- trocou e quando —, e quem confere um pedido de recuperação lê esta tabela antes de decidir
-- (docs/operacao/recuperacao-de-acesso.md §2).
--
-- SOMENTE-INSERÇÃO: nenhum código altera nem apaga linha daqui.
--
-- O documento de quem é MEI é o CPF dele, e por isso é dado pessoal (ADR-013 §1). O
-- titular é alcançável pelo estabelecimento_id e pelo trocado_por (ADR-013 §6).
create table troca_de_documento (
    id                 uuid        primary key,
    estabelecimento_id uuid        not null,

    -- O que saiu. O novo é o da loja, ou o anterior da troca seguinte.
    documento_anterior varchar(14) not null,

    -- Sem chave estrangeira: `usuario` mora no banco do identity-service.
    trocado_por        uuid        not null,
    trocado_em         timestamptz not null,

    constraint fk_troca_de_documento_estabelecimento
        foreign key (estabelecimento_id) references estabelecimento (id),

    constraint ck_troca_de_documento_11_ou_14_digitos
        check (documento_anterior ~ '^[0-9]{11}$' or documento_anterior ~ '^[0-9]{14}$')
);

create index idx_troca_de_documento_loja
    on troca_de_documento (estabelecimento_id, trocado_em desc);

create index idx_troca_de_documento_trocado_por
    on troca_de_documento (trocado_por);
