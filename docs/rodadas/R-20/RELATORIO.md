# R-20 — relatório da aplicação

**Aplicada em 12/12/2026, sobre `a34b938` (a R-19).** Pacote: `APLICAR-r20-v7-o-harness-do-assistente.md`,
com o script `razao-r20.mjs` e o `maos-r20.js` (as três trocas decididas na aplicação), os três
nesta pasta como rodaram.

## As versões que não se guardam

| Versão | Até onde foi | Por que parou |
|---|---|---|
| v3 | §0 e §2 rodados, nada escrito | oito achados do revisor de pacote (B1 a B8): a piora já medida no `PRD.md`:358 e :384; os pisos do escalonamento no §6; as regras do §4 e do §5 sobre o texto; a ADR-013 §8 não citada e *"coordenada nunca"* sem fonte; conversas *"reais anonimizadas"* contra a ADR-013:156 a :158; a busca `[Aa]ssistente` sem controle e sem casar *ASSISTIDO*; o censo sem comando; a P4 contra o `conversa.md`:195. O Rafael mandou parar e pedir versão nova |
| v4 e v6 | não chegaram à aplicação | a versão seguinte as substituiu antes de serem entregues para aplicar |
| v5 | §0 e §2 rodados, nada escrito | três frases e um controle: *"três gatilhos no sistema, sem o modelo"* contra o `conversa.md`:176 (o G1 é botão **e** detecção por texto) e :183 e :184; a coluna 3 da linha 140 dizendo *"nenhum documento decide o harness"*, contra a própria proposta; *"o §6 dá ao sistema as respostas"*, quando o §6 diz o que elas contêm; o censo sem controle. O Rafael mandou parar e pedir versão nova |

## §0

- `main` em `a34b938`; árvore só com `r20/`; data 12/12/2026.
- `r20/` com só `APLICAR-r20-v7-o-harness-do-assistente.md`, a proposta e o script.
- `docs/propostas/`: a fiscal, a do SaaS e a do cardápio por link.
- `grep -c "^| 139 "` → `1`; `grep -c "^| 140 "` → `0`.
- `gh run list`: os treze workflows, todos `success`.
- `node scripts/razao.mjs` (o antes): recorte **115**, dos quais 3 em arquivo que o git não conhece
  (os três `frontend/.tsbuild/`); segunda passada **28**; **139** linhas numeradas, sem falta nem
  repetida.

## §2

Cada linha disse o que a §1 diz. Nenhuma seção mudou de número; o `conversa.md` não ganhou regra
sobre nenhuma das quatro lacunas.

- `conversa.md`:12, *"A conversa entende. O sistema decide."*; os títulos de §1 a §16 nos lugares
  citados (§6 em :170, §10 em :296, §12 em :354, §15 em :430, §16 em :449).
- `censo=1`; o controle `grep -c "Injeção por construtor" CLAUDE.md` → `1`.
- `conversa.md`:176 a :179, a tabela do G1 ao G4; :183 e :184, *"Os três primeiros toleram uma falha
  de detecção"*.
- Os *templates* só no §7 (:246) e no §8 (:264 a :275), os da Meta.
- `assist=1`, `interpreta=1`; o controle acha **três** ADRs com *canal* no título (036, 075, 083).
- `PRD.md`:358, *"Acima de 70 % dos pedidos recorrentes"*; :384, o laço de conversa.
- `conversa.md`:113, :116, :195, :95, :203 e :204, :216 e :217, :454, :209 — o que a proposta cita.
- `CLAUDE.md`:328, *"no jar resolvido, não na memória"*.
- ADR-013:185 a :188 (o provedor é operador; *"o texto da mensagem, sem nome e sem telefone"*);
  :156 a :158 (*"excluído, não anonimizado"*); :84 (*"180 dias"* e *"além disso não serve a nada"*);
  :245 e :246 (a transferência internacional).
- `conversa.md`:366, a linha *Interpretação* do §12.
- `## Não` em :153, `## Dívidas sem gatilho escrito` em :271, a 139 em :262.
- A busca da célula da linha 140 (`grep -rl -e "prompt" -e "Prompt" -e "injeção" -e "Injeção" -e
  "versão do modelo" …`) → vazio (`1`).

## A revisão do pacote (v7), e a decisão do Rafael

O revisor achou **duas** frases que a fonte contradiz, e uma citação de seção errada. **O Rafael
escolheu corrigir aqui**, com as três trocas do `maos-r20.js`:

1. **A 3.4.** Dizia que *"o botão do G1, o contador do G2, a comparação do G3 e o piso do G4 não
   passam por ele (§6, :176 a :179)"*. Só o G3 diz *"no sistema"* (:178); o piso diz
   *"independente"* da interpretação em :190 a :193, fora da faixa citada; e o G2 é só *"Contador na
   conversa"* (:177), sem dizer o que conta como tentativa sem resolver — o rebaixamento do §3 (:95)
   conta falhas da interpretação. Passou a citar cada um na sua linha, e o contador do G2 entrou no
   que fica exposto.
2. **O parágrafo do censo da §3.** Dizia que os quatro lugares buscados são *"os lugares onde este
   projeto decide"*; o `CLAUDE.md`, em *"Onde as decisões moram"* (:454 a :468), lista também o
   `docs/architecture/` e o `contracts/`. Passou a *"os quatro lugares que a busca percorre"*. O
   revisor buscou as três palavras no repositório inteiro, fora de `rodadas`: só a injeção de
   dependência (`CLAUDE.md`:138, a skill `novo-caso-de-uso`, um javadoc de teste).
3. **A linha "O que não se guarda".** Citava *"ADR-013 §3"*; a coordenada está na §4 (:102), e a
   linha do áudio na §3 (:85) remete à §4. Passou a *"ADR-013 §4"*.

É a única diferença entre `r20/proposta/` e `docs/propostas/o-harness-do-assistente.md`, além da data.

Só relatório, sem mudança:

- a nota das duas pontas diz *"até a escolha do fornecedor"*; a ADR-013:245 e :246 diz *"Vira
  relevante ao escolher fornecedor no marco 7"* — não promete decidir nesse momento;
- o controle do censo é outro comando (sem `-i`, sem `-l`); o fiel seria o mesmo comando apontado para
  o `CLAUDE.md`;
- a célula da linha 140 não tem a grafia *"Versão do modelo"*, com maiúscula, que o censo com `-i`
  pega;
- na 3.2, um itálico aninhado fecha o de fora no meio da frase.

## §3

- §3.1: a proposta copiada, `<<DATA>>` trocado por 12/12/2026; `grep -c "<<"` → `0`. Depois,
  `node docs/rodadas/R-20/maos-r20.js` → `ok: 3 trocas`.
- §3.2: `node r20/razao-r20.mjs 12/12/2026 a34b938` →
  `ok: linha 140; recorte 115 → 116; vindas 60 → 61; contam 136 → 137; numeradas 139 → 140`.

A linha 140, como ficou (em `docs/dividas.md`:263):

- *Onde:* `docs/propostas/o-harness-do-assistente.md`, seção "Gatilho escrito"
- *O gatilho, copiado:* o parágrafo da seção, entre aspas e em itálico
- *O que se procurou:* nenhum documento decide as quatro lacunas da §3 da proposta, com a busca das
  três palavras e a de *assist* no título, medido em 12/12/2026, na R-20: vazio, com *canal* achando
- *O que o fecha:* as quatro lacunas viram decisão numa ADR, antes do primeiro turno interpretado por
  modelo

O cabeçalho: a linha 3 ganhou *"e na R-20, sobre `a34b938` mais a proposta do harness do
assistente"*; a frase da conta passou a *"A conta, em 12/12/2026, na R-20:"*.

A regra 15: `grep -rn "o-harness-do-assistente" docs --exclude-dir=rodadas` acha **só**
`docs/dividas.md:263`.

As formas da segunda passada no texto novo: nenhuma.

## §4 · O razão

| | antes | depois |
|---|---|---|
| o recorte estreito devolve | 115 | **116** |
| linhas vindas do recorte | 60 | **61** |
| segundos gatilhos dentro de uma seção | — | sem mudança |
| linhas que contam | 136 | **137** |
| linhas numeradas | 139 | **140** |
| a segunda passada | 28 | **28** |

Antes do `git add`, a linha *"dessas, em arquivo que o git não conhece"* deu 4, com a proposta.
