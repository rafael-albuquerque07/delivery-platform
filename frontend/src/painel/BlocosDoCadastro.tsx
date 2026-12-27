import { useState, type FormEvent } from 'react';

import {
  caminhoDasModalidades,
  caminhoDoDocumento,
  caminhoDoFuso,
  caminhoDosDados,
  caminhoDoTroco,
  definirDados,
  definirFuso,
  definirModalidades,
  definirTroco,
  trocarDocumento,
  type DadosDaLoja,
  type DocumentoDaLoja,
  type FusoDaLoja,
  type Modalidades,
  type Troco,
} from '../api/configuracao';
import { useRecurso } from '../api/useRecurso';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { Campo } from '../componentes/Campo';
import { Bloco } from './Bloco';
import { dataLegivel, documentoLegivel, telefoneLegivel } from './legivel';
import {
  FORMAS_DE_PAGAR,
  MODALIDADES,
  ROTULO_DA_FORMA,
  ROTULO_DO_FUSO,
  ROTULO_DO_TIPO,
  TIPOS_DE_OPERACAO,
  ZONAS,
  emOrdem,
  rotuloDaModalidade,
  type FormaDePagar,
  type TipoDeOperacao,
} from './listasDaLoja';
import { numeroDe, textoDe } from './numeros';
import { useGravacao } from './useGravacao';

/**
 * O que o cadastro da loja gravou, corrigido (ADR-092): os dados, o documento, o fuso, as
 * modalidades e o troco. São blocos da **Configuração da loja**, na forma dos que já havia
 * (ADR-082): cada um lê e salva o seu sub-recurso, e a recusa vai à tela como veio.
 *
 * **A tela avisa o que o servidor muda junto, e não decide nada disso:** o histórico do documento,
 * o fuso que só muda com a loja fora do horário, e o que sai com uma modalidade.
 */
const SELECT =
  'rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
const ROTULO = 'flex flex-col gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200';
const CAIXA = 'flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200';
const TEXTO = 'text-sm text-slate-700 dark:text-slate-300';

type Gravacao = ReturnType<typeof useGravacao>;

/** O fim de todo formulário: a recusa, o "salvo", e o botão. */
function Rodape({ gravacao, salvo, botao }: { gravacao: Gravacao; salvo: string; botao: string }) {
  return (
    <>
      {gravacao.recusa !== null && <Aviso tom="erro">{gravacao.recusa}</Aviso>}
      {gravacao.salvo && <Aviso tom="neutro">{salvo}</Aviso>}
      <div>
        <Botao type="submit" ocupado={gravacao.enviando}>
          {botao}
        </Botao>
      </div>
    </>
  );
}

// ------------------------------------------------------------------ os dados da loja

export function BlocoDosDados({
  estabelecimentoId,
  aoRenomear,
}: {
  estabelecimentoId: string;
  aoRenomear: (nome: string) => void;
}) {
  const recurso = useRecurso<DadosDaLoja>(caminhoDosDados(estabelecimentoId));
  return (
    <Bloco
      titulo="Dados da loja"
      descricao="O nome, o telefone e o endereço. Os pedidos que já saíram não mudam."
      recurso={recurso}
      carregando="Carregando os dados da loja…"
      semPermissao="Você não tem permissão para ver os dados desta loja."
      falha="Não foi possível ler os dados da loja agora."
    >
      {(dados) => (
        <EditorDosDados
          estabelecimentoId={estabelecimentoId}
          inicial={dados}
          aoRenomear={aoRenomear}
        />
      )}
    </Bloco>
  );
}

function camposDe(dados: DadosDaLoja) {
  return {
    nome: dados.nome ?? '',
    telefone: telefoneLegivel(dados.telefone),
    enderecoTextual: dados.enderecoTextual ?? '',
    bairro: dados.bairro ?? '',
  };
}

function EditorDosDados({
  estabelecimentoId,
  inicial,
  aoRenomear,
}: {
  estabelecimentoId: string;
  inicial: DadosDaLoja;
  aoRenomear: (nome: string) => void;
}) {
  const [campos, definirCampos] = useState(() => camposDe(inicial));
  const gravacao = useGravacao(
    'Você não tem permissão para mudar os dados desta loja.',
    'Não foi possível salvar os dados da loja agora.',
  );

  function mudar(parte: Partial<typeof campos>) {
    definirCampos((atual) => ({ ...atual, ...parte }));
    gravacao.mexeu();
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    void gravacao.gravar(
      (token) => definirDados(estabelecimentoId, campos, token),
      (voltou) => {
        definirCampos(camposDe(voltou));
        if (voltou.nome !== undefined) aoRenomear(voltou.nome);
      },
    );
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <Campo
        rotulo="Nome da loja"
        value={campos.nome}
        onChange={(evento) => mudar({ nome: evento.target.value })}
      />
      <Campo
        rotulo="Telefone da loja"
        inputMode="tel"
        value={campos.telefone}
        onChange={(evento) => mudar({ telefone: evento.target.value })}
      />
      <Campo
        rotulo="Endereço"
        value={campos.enderecoTextual}
        onChange={(evento) => mudar({ enderecoTextual: evento.target.value })}
      />
      <Campo
        rotulo="Bairro"
        value={campos.bairro}
        onChange={(evento) => mudar({ bairro: evento.target.value })}
      />
      <Rodape gravacao={gravacao} salvo="Dados da loja salvos." botao="Salvar dados" />
    </form>
  );
}

// ------------------------------------------------------------------ o documento

export function BlocoDoDocumento({ estabelecimentoId }: { estabelecimentoId: string }) {
  const recurso = useRecurso<DocumentoDaLoja>(caminhoDoDocumento(estabelecimentoId));
  return (
    <Bloco
      titulo="CPF ou CNPJ"
      descricao="Só o administrador vê e troca. O documento que sair fica guardado aqui, com a data."
      recurso={recurso}
      carregando="Carregando o documento da loja…"
      semPermissao="Só um administrador vê o documento desta loja."
      falha="Não foi possível ler o documento da loja agora."
    >
      {(dados) => <EditorDoDocumento estabelecimentoId={estabelecimentoId} inicial={dados} />}
    </Bloco>
  );
}

function EditorDoDocumento({
  estabelecimentoId,
  inicial,
}: {
  estabelecimentoId: string;
  inicial: DocumentoDaLoja;
}) {
  const [gravado, definirGravado] = useState(inicial);
  const [texto, definirTexto] = useState(documentoLegivel(inicial.documento));
  const gravacao = useGravacao(
    'Só um administrador troca o documento desta loja.',
    'Não foi possível salvar o documento da loja agora.',
  );
  const trocas = gravado.trocas ?? [];

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    void gravacao.gravar(
      (token) => trocarDocumento(estabelecimentoId, { documento: texto }, token),
      (voltou) => {
        definirGravado(voltou);
        definirTexto(documentoLegivel(voltou.documento));
      },
    );
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <Campo
        rotulo="CPF ou CNPJ da loja"
        inputMode="numeric"
        value={texto}
        onChange={(evento) => {
          definirTexto(evento.target.value);
          gravacao.mexeu();
        }}
      />
      {trocas.length > 0 && (
        <ul aria-label="Documentos anteriores" className="flex flex-col gap-1">
          {trocas.map((troca) => (
            <li key={`${troca.trocadoEm}-${troca.documentoAnterior}`} className={TEXTO}>
              <span className="tabular-nums">{documentoLegivel(troca.documentoAnterior)}</span>
              {` até ${dataLegivel(troca.trocadoEm)}`}
            </li>
          ))}
        </ul>
      )}
      <Rodape gravacao={gravacao} salvo="Documento salvo." botao="Salvar documento" />
    </form>
  );
}

// ------------------------------------------------------------------ o fuso

export function BlocoDoFuso({ estabelecimentoId }: { estabelecimentoId: string }) {
  const recurso = useRecurso<FusoDaLoja>(caminhoDoFuso(estabelecimentoId));
  return (
    <Bloco
      titulo="Fuso horário"
      descricao="Só muda com a loja fora do horário de funcionamento. Loja em pausa não conta como fechada."
      recurso={recurso}
      carregando="Carregando o fuso horário…"
      semPermissao="Você não tem permissão para ver o fuso horário desta loja."
      falha="Não foi possível ler o fuso horário agora."
    >
      {(dados) => (
        <EditorDoFuso estabelecimentoId={estabelecimentoId} inicial={dados.fusoHorario ?? ''} />
      )}
    </Bloco>
  );
}

function EditorDoFuso({
  estabelecimentoId,
  inicial,
}: {
  estabelecimentoId: string;
  inicial: string;
}) {
  const [fuso, definirFusoEscolhido] = useState(inicial);
  const gravacao = useGravacao(
    'Você não tem permissão para mudar o fuso horário desta loja.',
    'Não foi possível salvar o fuso horário agora.',
  );
  // O contrato desta rota traz o fuso como texto. Um que a lista não conhece continua escolhido,
  // com o nome que veio: sem isto o navegador mostraria o primeiro da lista no lugar dele.
  const conhecido = fuso in ROTULO_DO_FUSO;

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    void gravacao.gravar(
      (token) => definirFuso(estabelecimentoId, { fusoHorario: fuso }, token),
      (voltou) => definirFusoEscolhido(voltou.fusoHorario ?? fuso),
    );
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <label className={ROTULO}>
        Fuso horário da loja
        <select
          value={fuso}
          onChange={(evento) => {
            definirFusoEscolhido(evento.target.value);
            gravacao.mexeu();
          }}
          className={SELECT}
        >
          {!conhecido && <option value={fuso}>{fuso}</option>}
          {ZONAS.map((zona) => (
            <option key={zona} value={zona}>
              {ROTULO_DO_FUSO[zona]}
            </option>
          ))}
        </select>
      </label>
      <Rodape gravacao={gravacao} salvo="Fuso horário salvo." botao="Salvar fuso" />
    </form>
  );
}

// ------------------------------------------------------------------ as modalidades

type Matriz = Record<string, FormaDePagar[]>;

export function BlocoDasModalidades({
  estabelecimentoId,
  aoSalvar,
}: {
  estabelecimentoId: string;
  aoSalvar: () => void;
}) {
  const recurso = useRecurso<Modalidades>(caminhoDasModalidades(estabelecimentoId));
  return (
    <Bloco
      titulo="Como a loja opera"
      descricao="Marque as formas de pagar de cada modalidade. Sem nenhuma marcada, a loja não aceita aquela modalidade."
      recurso={recurso}
      carregando="Carregando as modalidades…"
      semPermissao="Você não tem permissão para ver as modalidades desta loja."
      falha="Não foi possível ler as modalidades agora."
    >
      {(dados) => (
        <EditorDasModalidades
          estabelecimentoId={estabelecimentoId}
          inicial={dados}
          aoSalvar={aoSalvar}
        />
      )}
    </Bloco>
  );
}

function EditorDasModalidades({
  estabelecimentoId,
  inicial,
  aoSalvar,
}: {
  estabelecimentoId: string;
  inicial: Modalidades;
  aoSalvar: () => void;
}) {
  const [gravada, definirGravada] = useState<Matriz>(inicial.metodosPorModalidade ?? {});
  const [matriz, definirMatriz] = useState<Matriz>(gravada);
  const [tipo, definirTipo] = useState<TipoDeOperacao>(inicial.tipoDeOperacao ?? 'PRODUCAO');
  const gravacao = useGravacao(
    'Você não tem permissão para mudar as modalidades desta loja.',
    'Não foi possível salvar as modalidades agora.',
  );
  // As que a tela conhece, e as que a leitura trouxe: a desconhecida não some ao salvar.
  const linhas = emOrdem([...new Set([...MODALIDADES, ...Object.keys(matriz)])]);
  const saem = linhas.filter((uma) => tem(gravada, uma) && !tem(matriz, uma));
  const entram = linhas.filter((uma) => !tem(gravada, uma) && tem(matriz, uma));

  function alternar(modalidade: string, forma: FormaDePagar) {
    definirMatriz((atual) => {
      const marcadas = atual[modalidade] ?? [];
      return {
        ...atual,
        [modalidade]: marcadas.includes(forma)
          ? marcadas.filter((uma) => uma !== forma)
          : [...marcadas, forma],
      };
    });
    gravacao.mexeu();
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    // Só as linhas marcadas, como no cadastro. Vazia vai vazia: quem recusa é o agregado (M12).
    const metodosPorModalidade = Object.fromEntries(
      Object.entries(matriz).filter(([, formas]) => formas.length > 0),
    );
    void gravacao.gravar(
      (token) =>
        definirModalidades(
          estabelecimentoId,
          { tipoDeOperacao: tipo, metodosPorModalidade },
          token,
        ),
      (voltou) => {
        definirGravada(voltou.metodosPorModalidade ?? {});
        definirMatriz(voltou.metodosPorModalidade ?? {});
        definirTipo(voltou.tipoDeOperacao ?? tipo);
        // Com as mesmas modalidades, o mínimo não muda; o desconto só zera em loja sem retirada,
        // onde não vale nada (ADR-092, Decisão 4).
        if (saem.length > 0 || entram.length > 0) aoSalvar();
      },
    );
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <label className={ROTULO}>
        Tipo de operação
        <select
          value={tipo}
          onChange={(evento) => {
            definirTipo(evento.target.value as TipoDeOperacao);
            gravacao.mexeu();
          }}
          className={SELECT}
        >
          {TIPOS_DE_OPERACAO.map((valor) => (
            <option key={valor} value={valor}>
              {ROTULO_DO_TIPO[valor]}
            </option>
          ))}
        </select>
      </label>
      {linhas.map((modalidade) => (
        <div
          key={modalidade}
          role="group"
          aria-label={`Formas de pagar na ${rotuloDaModalidade(modalidade).toLowerCase()}`}
        >
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {rotuloDaModalidade(modalidade)}
          </p>
          <div className="mt-1 flex flex-wrap gap-4">
            {FORMAS_DE_PAGAR.map((forma) => (
              <label key={forma} className={CAIXA}>
                <input
                  type="checkbox"
                  checked={(matriz[modalidade] ?? []).includes(forma)}
                  onChange={() => alternar(modalidade, forma)}
                />
                {ROTULO_DA_FORMA[forma]}
              </label>
            ))}
          </div>
        </div>
      ))}
      {saem.map((modalidade) => (
        <p key={modalidade} className={TEXTO}>
          {modalidade === 'RETIRADA'
            ? 'Ao salvar, a loja deixa de aceitar retirada: o pedido mínimo dela sai, e o desconto de retirada volta a zero. Se a retirada voltar, os dois são digitados de novo.'
            : `Ao salvar, a loja deixa de aceitar ${rotuloDaModalidade(modalidade).toLowerCase()}, e o pedido mínimo dela sai.`}
        </p>
      ))}
      {entram.map((modalidade) => (
        <p key={modalidade} className={TEXTO}>
          {`Ao salvar, a loja passa a aceitar ${rotuloDaModalidade(modalidade).toLowerCase()}, sem pedido mínimo.`}
        </p>
      ))}
      <Rodape gravacao={gravacao} salvo="Modalidades salvas." botao="Salvar modalidades" />
    </form>
  );
}

function tem(matriz: Matriz, modalidade: string): boolean {
  return (matriz[modalidade] ?? []).length > 0;
}

// ------------------------------------------------------------------ o troco

export function BlocoDoTroco({ estabelecimentoId }: { estabelecimentoId: string }) {
  const recurso = useRecurso<Troco>(caminhoDoTroco(estabelecimentoId));
  return (
    <Bloco
      titulo="Troco"
      descricao="O maior troco que a loja consegue dar, e se ela aceita o pedido que passa dele."
      recurso={recurso}
      carregando="Carregando o troco…"
      semPermissao="Você não tem permissão para ver o troco desta loja."
      falha="Não foi possível ler o troco agora."
    >
      {(dados) => <EditorDoTroco estabelecimentoId={estabelecimentoId} inicial={dados} />}
    </Bloco>
  );
}

function EditorDoTroco({
  estabelecimentoId,
  inicial,
}: {
  estabelecimentoId: string;
  inicial: Troco;
}) {
  const [fundo, definirFundo] = useState(textoDe(inicial.fundoMaximoDeTroco));
  const [aceita, definirAceita] = useState(inicial.aceitaPedidoSemTrocoDisponivel ?? false);
  const gravacao = useGravacao(
    'Você não tem permissão para mudar o troco desta loja.',
    'Não foi possível salvar o troco agora.',
  );

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    void gravacao.gravar(
      (token) =>
        definirTroco(
          estabelecimentoId,
          { fundoMaximoDeTroco: numeroDe(fundo), aceitaPedidoSemTrocoDisponivel: aceita },
          token,
        ),
      (voltou) => {
        definirFundo(textoDe(voltou.fundoMaximoDeTroco));
        definirAceita(voltou.aceitaPedidoSemTrocoDisponivel ?? aceita);
      },
    );
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <Campo
        rotulo="Fundo máximo de troco (R$)"
        inputMode="decimal"
        value={fundo}
        onChange={(evento) => {
          definirFundo(evento.target.value);
          gravacao.mexeu();
        }}
      />
      <label className={CAIXA}>
        <input
          type="checkbox"
          checked={aceita}
          onChange={(evento) => {
            definirAceita(evento.target.checked);
            gravacao.mexeu();
          }}
        />
        Aceitar pedido mesmo sem troco disponível
      </label>
      <Rodape gravacao={gravacao} salvo="Troco salvo." botao="Salvar troco" />
    </form>
  );
}
