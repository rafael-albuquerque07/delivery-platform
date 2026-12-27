-- A MARCAR_DISPONIBILIDADE nasce (E-12; ADR-093): marcar o que acabou, sem alterar o produto.
--
-- Quem recebe: todo membro que tem a ALTERAR_PRODUTO. Não muda o que ninguém pode fazer — ela já
-- marcava, e continua marcando sozinha no catalog. O que muda é o convite: a A2 só deixa oferecer o que
-- se tem, e sem esta linha o dono de uma loja que já existe não teria como dá-la ao atendente.
--
-- Diferente da V9, sem as condições do fundador: ali a permissão era um poder novo; aqui é uma parte de
-- um poder que a pessoa já tem.
--
-- Sem filtro de estado: permissão não é acesso, e SUSPENSO ou REMOVIDO já barram sozinhos.
insert into membro_permissao (membro_id, permissao)
select membro_id, 'MARCAR_DISPONIBILIDADE'
from membro_permissao
where permissao = 'ALTERAR_PRODUTO'
on conflict (membro_id, permissao) do nothing;
