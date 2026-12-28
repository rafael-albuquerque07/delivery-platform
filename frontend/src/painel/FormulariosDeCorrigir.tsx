import { useState, type FormEvent, type ReactNode } from 'react';

import {
  corrigirGrupo,
  corrigirOpcao,
  corrigirProduto,
  renomearSecao,
  type SecaoCriada,
} from '../api/cardapio';
import { useRecurso } from '../api/useRecurso';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { Campo } from '../componentes/Campo';
import { caminhoDasSecoes, secaoParaTela, type CategoriaDoContrato } from './cardapio';
import { MODOS, type ModoDeControle } from './modos';
import { numeroDe, textoDe } from './numeros';
import type { GrupoNaTela, OpcaoNaTela, ProdutoAbertoNaTela } from './produtoInteiro';
import { useGravacao } from './useGravacao';

/**
 * Corrigir o que já está no cardápio (ADR-093): o produto, o grupo, a opção e o nome da seção. Cada
 * formulário nasce preenchido com o que está gravado, no lugar da coisa que ele corrige, e some quando
 * salva: **a tela mostra o que voltou, e isso é a confirmação.**
 *
 * **A tela não antecipa o que o servidor recusa** (`premissas-do-front.md` §3): no produto publicado, ele
 * recobra as regras da publicação, e a frase vem dele.
 */
const SELECT =
  'rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
const ROTULO = 'flex flex-col gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200';

type Gravacao = ReturnType<typeof useGravacao>;

function Moldura({
  nome,
  gravacao,
  aoEnviar,
  aoCancelar,
  children,
}: {
  /** O nome do formulário para quem não vê a tela: "Corrigir Tamanho". */
  nome: string;
  gravacao: Gravacao;
  aoEnviar: () => void;
  aoCancelar: () => void;
  children: ReactNode;
}) {
  function enviar(evento: FormEvent) {
    evento.preventDefault();
    aoEnviar();
  }
  return (
    <form
      aria-label={nome}
      onSubmit={enviar}
      onChange={gravacao.mexeu}
      className="my-2 flex flex-col gap-3 rounded border border-slate-300 p-3 dark:border-slate-600"
      noValidate
    >
      {children}
      {gravacao.recusa !== null && <Aviso tom="erro">{gravacao.recusa}</Aviso>}
      <div className="flex flex-wrap gap-3">
        <Botao type="submit" ocupado={gravacao.enviando}>
          Salvar
        </Botao>
        <Botao type="button" variante="discreto" onClick={aoCancelar}>
          Cancelar
        </Botao>
      </div>
    </form>
  );
}

const SEM_PERMISSAO = 'Você não tem permissão para mudar este produto.';

// ------------------------------------------------------------------ o produto

export function CorrigirProduto({
  estabelecimentoId,
  produto,
  aoSalvar,
  aoCancelar,
}: {
  estabelecimentoId: string;
  produto: ProdutoAbertoNaTela;
  aoSalvar: () => void;
  aoCancelar: () => void;
}) {
  const secoes = useRecurso<CategoriaDoContrato[]>(caminhoDasSecoes(estabelecimentoId));
  const [categoriaId, definirCategoria] = useState(produto.categoriaId);
  const [nome, definirNome] = useState(produto.nome);
  const [preco, definirPreco] = useState(textoDe(produto.precoBase));
  const [descricao, definirDescricao] = useState(produto.descricao);
  const [modo, definirModo] = useState<ModoDeControle>(produto.modo);
  const gravacao = useGravacao(SEM_PERMISSAO, 'Não foi possível salvar o produto agora.');

  if (secoes.estado === 'carregando') {
    return <p className="text-sm text-slate-500 dark:text-slate-400">Carregando as seções…</p>;
  }
  if (secoes.estado === 'erro') {
    return (
      <div className="my-2 flex flex-col items-start gap-3">
        <Aviso tom="erro">Não deu para carregar as seções do cardápio agora.</Aviso>
        <Botao type="button" variante="discreto" onClick={aoCancelar}>
          Cancelar
        </Botao>
      </div>
    );
  }
  const lista = (secoes.dados ?? []).map(secaoParaTela);

  function salvar() {
    void gravacao.gravar(
      (token) =>
        corrigirProduto(
          estabelecimentoId,
          produto.id,
          { categoriaId, nome, descricao, precoBase: numeroDe(preco), modoDeControle: modo },
          token,
        ),
      aoSalvar,
    );
  }

  return (
    <Moldura
      nome={`Corrigir ${produto.nome}`}
      gravacao={gravacao}
      aoEnviar={salvar}
      aoCancelar={aoCancelar}
    >
      {produto.publicacao === 'ATIVO' && (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Este produto está no cardápio: o que você salvar já vale para o próximo pedido. Os pedidos
          feitos não mudam.
        </p>
      )}
      <label className={ROTULO}>
        Seção
        <select
          value={categoriaId}
          onChange={(e) => definirCategoria(e.target.value)}
          className={SELECT}
        >
          {/* A seção que não existe mais (ADR-067 §2): sem isto, o navegador mostraria a primeira. */}
          {!lista.some((secao) => secao.id === categoriaId) && (
            <option value={categoriaId}>Escolha a seção</option>
          )}
          {lista.map((secao) => (
            <option key={secao.id} value={secao.id}>
              {secao.nome}
            </option>
          ))}
        </select>
      </label>
      <Campo rotulo="Nome" value={nome} onChange={(e) => definirNome(e.target.value)} />
      <Campo
        rotulo="Preço"
        inputMode="decimal"
        value={preco}
        onChange={(e) => definirPreco(e.target.value)}
        dica="Em reais. O preço de cada tamanho se corrige na opção."
      />
      <Campo
        rotulo="Descrição (opcional)"
        value={descricao}
        onChange={(e) => definirDescricao(e.target.value)}
      />
      <label className={ROTULO}>
        Ele pode acabar?
        <select
          value={modo}
          onChange={(e) => definirModo(e.target.value as ModoDeControle)}
          className={SELECT}
        >
          {(Object.keys(MODOS) as ModoDeControle[]).map((um) => (
            <option key={um} value={um}>
              {MODOS[um]}
            </option>
          ))}
        </select>
      </label>
    </Moldura>
  );
}

// ------------------------------------------------------------------ o grupo

export function CorrigirGrupo({
  estabelecimentoId,
  produtoId,
  grupo,
  aoSalvar,
  aoCancelar,
}: {
  estabelecimentoId: string;
  produtoId: string;
  grupo: GrupoNaTela;
  aoSalvar: () => void;
  aoCancelar: () => void;
}) {
  const [nome, definirNome] = useState(grupo.nome);
  const [minimo, definirMinimo] = useState(String(grupo.minimo));
  const [maximo, definirMaximo] = useState(String(grupo.maximo));
  const gravacao = useGravacao(SEM_PERMISSAO, 'Não foi possível salvar o grupo agora.');

  function salvar() {
    void gravacao.gravar(
      (token) =>
        corrigirGrupo(
          estabelecimentoId,
          produtoId,
          grupo.id,
          { nome, minEscolhas: numeroDe(minimo), maxEscolhas: numeroDe(maximo) },
          token,
        ),
      aoSalvar,
    );
  }

  return (
    <Moldura
      nome={`Corrigir ${grupo.nome}`}
      gravacao={gravacao}
      aoEnviar={salvar}
      aoCancelar={aoCancelar}
    >
      <Campo rotulo="Nome do grupo" value={nome} onChange={(e) => definirNome(e.target.value)} />
      <div className="flex flex-wrap gap-3">
        <Campo
          rotulo="Mínimo de escolhas"
          inputMode="numeric"
          value={minimo}
          onChange={(e) => definirMinimo(e.target.value)}
          dica="Zero se for opcional."
        />
        <Campo
          rotulo="Máximo de escolhas"
          inputMode="numeric"
          value={maximo}
          onChange={(e) => definirMaximo(e.target.value)}
        />
      </div>
    </Moldura>
  );
}

// ------------------------------------------------------------------ a opção

export function CorrigirOpcao({
  estabelecimentoId,
  produtoId,
  grupoId,
  opcao,
  aoSalvar,
  aoCancelar,
}: {
  estabelecimentoId: string;
  produtoId: string;
  grupoId: string;
  opcao: OpcaoNaTela;
  aoSalvar: () => void;
  aoCancelar: () => void;
}) {
  const [nome, definirNome] = useState(opcao.nome);
  const [acrescimo, definirAcrescimo] = useState(textoDe(opcao.valor));
  const gravacao = useGravacao(SEM_PERMISSAO, 'Não foi possível salvar a opção agora.');

  function salvar() {
    void gravacao.gravar(
      (token) =>
        corrigirOpcao(
          estabelecimentoId,
          produtoId,
          grupoId,
          opcao.id,
          { nome, acrescimo: numeroDe(acrescimo) },
          token,
        ),
      aoSalvar,
    );
  }

  return (
    <Moldura
      nome={`Corrigir ${opcao.nome}`}
      gravacao={gravacao}
      aoEnviar={salvar}
      aoCancelar={aoCancelar}
    >
      <Campo rotulo="Nome da opção" value={nome} onChange={(e) => definirNome(e.target.value)} />
      <Campo
        rotulo="Acréscimo"
        inputMode="decimal"
        value={acrescimo}
        onChange={(e) => definirAcrescimo(e.target.value)}
        dica="Em reais, somado ao preço do produto. Zero e negativo também valem, como -2,00."
      />
    </Moldura>
  );
}

// ------------------------------------------------------------------ o nome da seção

export function RenomearSecao({
  estabelecimentoId,
  secao,
  aoSalvar,
  aoCancelar,
}: {
  estabelecimentoId: string;
  secao: { id: string; nome: string };
  aoSalvar: (secao: SecaoCriada) => void;
  aoCancelar: () => void;
}) {
  const [nome, definirNome] = useState(secao.nome);
  const gravacao = useGravacao(
    'Você não tem permissão para renomear seção nesta loja.',
    'Não foi possível renomear a seção agora.',
  );

  function salvar() {
    void gravacao.gravar(
      (token) => renomearSecao(estabelecimentoId, secao.id, { nome }, token),
      aoSalvar,
    );
  }

  return (
    <Moldura
      nome={`Renomear ${secao.nome}`}
      gravacao={gravacao}
      aoEnviar={salvar}
      aoCancelar={aoCancelar}
    >
      <Campo rotulo="Nome da seção" value={nome} onChange={(e) => definirNome(e.target.value)} />
    </Moldura>
  );
}
