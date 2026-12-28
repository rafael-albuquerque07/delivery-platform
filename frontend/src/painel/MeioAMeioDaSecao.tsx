import { useState, type FormEvent } from 'react';

import {
  caminhoDoMeioAMeio,
  definirMeioAMeioDaSecao,
  definirMeioAMeioDoProduto,
  type SaboresQueCombinam,
  type SecaoCriada,
} from '../api/cardapio';
import { useRecurso } from '../api/useRecurso';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import type { RegraDoMeioAMeio, SecaoDoCardapio } from './cardapio';
import { produtoParaTela, type Produto } from './produtos';
import { useGravacao } from './useGravacao';

/**
 * O meio a meio de uma seção (ADR-094): ligar, escolher a conta, tirar um sabor da mistura, e ver quais
 * combinam.
 *
 * **O aviso dos Procons aparece quando a loja escolhe a mais cara** (Decisão 1), antes de salvar. É
 * informação para quem decide, e a tela não decide por ele.
 *
 * **Quais combinam é o servidor que diz** (Decisão 8). A tela tem os nomes dos tamanhos à mão em outras
 * leituras, e não os compara: seria a segunda cópia da regra.
 */
const TEXTO = 'text-sm text-slate-700 dark:text-slate-300';
const CAIXA = 'flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200';

const REGRAS: Record<RegraDoMeioAMeio, string> = {
  MEDIA: 'A média dos dois sabores',
  MAIS_CARA: 'O preço do sabor mais caro',
};

export function MeioAMeioDaSecao({
  estabelecimentoId,
  secao,
  produtos,
  aoMudarSecao,
  aoMudarProduto,
}: {
  estabelecimentoId: string;
  secao: SecaoDoCardapio;
  produtos: readonly Produto[];
  aoMudarSecao: (secao: SecaoCriada) => void;
  aoMudarProduto: (produto: Produto) => void;
}) {
  const [aceita, definirAceita] = useState(secao.meioAMeio !== null);
  const [regra, definirRegra] = useState<RegraDoMeioAMeio>(secao.meioAMeio ?? 'MEDIA');
  // Cada mudança de um sabor refaz a leitura de quais combinam.
  const [geracao, definirGeracao] = useState(0);
  // E publicar ou tirar do ar também: só o que está no cardápio conta.
  const noCardapio = produtos.filter((p) => p.publicacao === 'ATIVO').map((p) => p.id);
  const gravacao = useGravacao(
    'Você não tem permissão para mudar o meio a meio desta loja.',
    'Não foi possível salvar o meio a meio agora.',
  );

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    void gravacao.gravar(
      (token) =>
        definirMeioAMeioDaSecao(
          estabelecimentoId,
          secao.id,
          aceita ? { aceita, regra } : { aceita },
          token,
        ),
      (voltou) => {
        // Desligada, a regra não fica guardada: religar começa da média (ADR-094).
        definirRegra(voltou.meioAMeio ?? 'MEDIA');
        aoMudarSecao(voltou);
      },
    );
  }

  return (
    <div className="my-2 flex flex-col gap-4 rounded border border-slate-300 p-3 dark:border-slate-600">
      <form
        aria-label={`Meio a meio em ${secao.nome}`}
        onSubmit={enviar}
        onChange={gravacao.mexeu}
        className="flex flex-col gap-3"
        noValidate
      >
        <label className={CAIXA}>
          <input
            type="checkbox"
            checked={aceita}
            onChange={(e) => definirAceita(e.target.checked)}
            className="mt-1"
          />
          Vender com dois sabores os produtos desta seção
        </label>
        {aceita && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium text-slate-800 dark:text-slate-200">
              Quanto custa
            </legend>
            {(Object.keys(REGRAS) as RegraDoMeioAMeio[]).map((uma) => (
              <label key={uma} className={CAIXA}>
                <input
                  type="radio"
                  name={`regra-${secao.id}`}
                  checked={regra === uma}
                  onChange={() => definirRegra(uma)}
                  className="mt-1"
                />
                {REGRAS[uma]}
              </label>
            ))}
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Uma pizza de R$ 55 com uma de R$ 85: pela média, R$ 70; pela mais cara, R$ 85. O
              adicional soma inteiro, uma vez. A borda, se tiver dois preços, soma o maior.
            </p>
            {regra === 'MAIS_CARA' && (
              <p
                role="note"
                className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
              >
                Há Procons que consideram abusivo cobrar pela mais cara e orientam a cobrar a média,
                como os do Amazonas (2024) e de Uberaba (2023). A escolha é da loja, e o cliente tem
                de ver a regra antes de fechar o pedido. Isto é informação, e não parecer jurídico.
              </p>
            )}
          </fieldset>
        )}
        {gravacao.recusa !== null && <Aviso tom="erro">{gravacao.recusa}</Aviso>}
        {gravacao.salvo && <Aviso tom="neutro">Meio a meio salvo.</Aviso>}
        <div>
          <Botao type="submit" ocupado={gravacao.enviando}>
            Salvar meio a meio
          </Botao>
        </div>
      </form>

      {secao.meioAMeio !== null && produtos.length > 0 && (
        <div role="group" aria-label="Sabores que entram" className="flex flex-col gap-2">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            Quais entram na mistura
          </p>
          {produtos.map((produto) => (
            <SaborQueEntra
              key={produto.id}
              estabelecimentoId={estabelecimentoId}
              produto={produto}
              aoMudar={(novo) => {
                aoMudarProduto(novo);
                definirGeracao((atual) => atual + 1);
              }}
            />
          ))}
        </div>
      )}

      <QuaisCombinam
        key={[geracao, ...noCardapio].join(' ')}
        estabelecimentoId={estabelecimentoId}
        secaoId={secao.id}
      />
    </div>
  );
}

/** Uma caixa por sabor, e ela grava no toque: é um sim ou não, como marcar o que acabou. */
function SaborQueEntra({
  estabelecimentoId,
  produto,
  aoMudar,
}: {
  estabelecimentoId: string;
  produto: Produto;
  aoMudar: (produto: Produto) => void;
}) {
  const gravacao = useGravacao(
    'Você não tem permissão para mudar este produto.',
    'Não foi possível salvar agora.',
  );
  return (
    <div>
      <label className={CAIXA}>
        <input
          type="checkbox"
          checked={produto.aceitaMeioAMeio}
          disabled={gravacao.enviando}
          onChange={(e) => {
            const aceita = e.target.checked;
            void gravacao.gravar(
              (token) =>
                definirMeioAMeioDoProduto(estabelecimentoId, produto.id, { aceita }, token),
              (voltou) => aoMudar(produtoParaTela(voltou)),
            );
          }}
          className="mt-1"
        />
        {produto.nome}
      </label>
      {gravacao.recusa !== null && <Aviso tom="erro">{gravacao.recusa}</Aviso>}
    </div>
  );
}

function QuaisCombinam({
  estabelecimentoId,
  secaoId,
}: {
  estabelecimentoId: string;
  secaoId: string;
}) {
  const recurso = useRecurso<SaboresQueCombinam[]>(caminhoDoMeioAMeio(estabelecimentoId, secaoId));

  if (recurso.estado === 'carregando') {
    return <p className={TEXTO}>Vendo quais combinam…</p>;
  }
  if (recurso.estado === 'erro') {
    return <p className={TEXTO}>Não deu para ver agora quais sabores combinam.</p>;
  }
  const conjuntos = recurso.dados ?? [];
  const quantos = conjuntos.reduce((soma, um) => soma + (um.sabores ?? []).length, 0);

  if (quantos < 2) {
    return (
      <p className={TEXTO}>
        Para vender meio a meio, a seção precisa de pelo menos dois sabores no cardápio que entrem
        na mistura.
      </p>
    );
  }
  if (conjuntos.length === 1) {
    return <p className={TEXTO}>Todos os sabores que entram na mistura combinam entre si.</p>;
  }
  return (
    <div className="flex flex-col gap-2">
      <p className={TEXTO}>
        Nem todos combinam. Só se misturam em qualquer tamanho os que estão na mesma linha:
      </p>
      <ul aria-label="Sabores que combinam" className="flex list-disc flex-col gap-1 pl-5">
        {conjuntos.map((conjunto, i) => (
          <li key={i} className={TEXTO}>
            <span className="font-medium">
              {(conjunto.sabores ?? []).map((sabor) => sabor.nome).join(', ')}
            </span>
            {(conjunto.escolhas ?? []).length === 0
              ? ' — sem tamanho'
              : (conjunto.escolhas ?? []).map(
                  (escolha) => ` — ${escolha.grupo}: ${(escolha.opcoes ?? []).join(', ')}`,
                )}
          </li>
        ))}
      </ul>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        O tamanho precisa ter o mesmo nome nos dois: “Grande” e “G” não se juntam. Corrija o nome no
        produto.
      </p>
    </div>
  );
}
