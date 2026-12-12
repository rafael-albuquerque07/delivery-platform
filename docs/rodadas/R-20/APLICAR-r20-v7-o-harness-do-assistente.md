# R-20 v7 — o harness do assistente, guardado como proposta com gatilho

**A v7 é a v6 com os pontos que o agente deixou só para o relatório da v5 parada.** Cada um conferido
na linha aberta. *Nenhuma decisão mudou, e o razão é o mesmo.*

- **o dado ao provedor** juntava o que sai ao provedor (ADR-013 §8) com o que não se guarda (o áudio,
  a coordenada — o §12 fala de guardar, não de enviar). Viram duas linhas; e entra uma nota com as
  duas pontas que a ADR-013 deixa: o telefone dentro do texto é *"inevitável"* (:156), e a
  transferência internacional fica sem decisão (:245);
- **as conversas de prova:** *"não serve como está"* sugeria que uma versão limpa serviria, e a
  ADR-013:158 diz *"Não se tenta limpar texto livre"*. Passa a *"não serve"*, com a :84 — *"além
  disso não serve a nada"* — como fonte, no lugar de uma base legal sem linha;
- **o PRD:358** com *"dos pedidos recorrentes"*, e sem *"em produção"*, que o PRD não diz;
- **as ferramentas** leem o cardápio — a `OperacaoPort` não lê pedido;
- **a devolução** citada na :209, fora da faixa :174 a :197;
- **o título da §3:** *"O que nenhuma decisão escrita cobre"*, do tamanho do censo — os lugares onde o
  projeto decide —, e não *"nenhum documento"*;
- **a linha 140** reverifica as três palavras do censo, e não só *"prompt"* — com `-e` e as grafias,
  sem `-i`, para não abortar no Git Bash;
- a tabela de premissas em ordem.

**A v6 é a v5 com três frases e um controle que o revisor achou.** As três frases são minhas, da v4 e
da v5: escrevi a partir do resumo dos achados, e não da tabela do §6 aberta. *Nenhuma decisão mudou.*

- **os gatilhos "no sistema, sem o modelo":** o G1 é detectado por **botão dedicado e por detecção
  no texto** (:176), e o §6 separa os gatilhos pelo que toleram de falha (:183 e :184), não por
  sistema contra modelo. A proposta passa a dizer o que cada um usa, pela tabela;
- **a linha 140:** dizia *"nenhum documento decide o harness do assistente"*, e a proposta diz que o
  `conversa.md` desenha quase todo ele. Passa a *"nenhum documento decide as quatro lacunas da §3 da
  proposta"*;
- **as respostas do §6:** a v5 dizia que o §6 *"dá ao sistema"* as respostas do G4 e de fora do
  horário. Ele diz o que elas contêm, e não quem as redige; e a do G4 vale antes do marco 9;
- **o controle do censo:** `grep -c "Injeção por construtor" CLAUDE.md` acha um — a busca acharia a
  palavra se ela estivesse lá.

**A v5 foi parada antes de escrever.** Ela, a v3 e a v4 não se guardam.

**A v5 é a v4 com os pontos que o agente deixou só para o relatório da v3 parada**, para o revisor
não parar neles. *Nenhuma decisão mudou, e o razão é o mesmo da v4.*

- *"desde o 7a"* cita a ADR-075 §1, que é a fonte; *"duas falhas"* passa a *"duas falhas seguidas"*,
  como o §3:95; *"devolução só por ato humano"* passa a *"a devolução ao modo automático só por ato do
  atendente"* — a outra palavra se confundia com a `Devolucao` da ADR-030;
- a 3.1 cita também as respostas que o §6 já dá ao sistema (:203 e :204, :216 e :217) e o texto da
  persona que o §16 deixa sem decisão (:454);
- o cuidado do adaptador cita a regra do `CLAUDE.md` como ela é — *"no jar resolvido, não na
  memória"* —, e não *"não na documentação"*;
- *"a alternativa coerente com o §10"* dizia mais que o §10: passa a descrever o `Contexto` que a
  porta recebe, sem atribuir ao §10 quem o monta.

**A v4 é a v3 com os oito pontos que o revisor de pacote achou**, cada um conferido por mim nas fontes
abertas inteiras, e não no resumo do achado. *Nenhuma decisão mudou, e as quatro lacunas continuam
abertas.* Os oito são meus:

- **B1 — a piora:** a v3 dizia que *"a primeira notícia de uma piora é um pedido errado"*. O PRD mede
  os pedidos concluídos sem intervenção (:358) e alerta o laço de conversa (:384). A lacuna fica:
  nada pega a piora **antes** da troca;
- **B2 — o escalonamento:** a 3.4 dizia que nada segura o escalonamento contra a mensagem que manda no
  modelo. O botão do G1, o contador, a comparação e o piso da alergia não passam por ele (§6). O que
  fica exposto é a detecção do G1 no texto e a camada do modelo que também escalona (:195);
- **B3 — a regra que já existe:** a 3.1 não citava o §4 (:113, :116) nem o §5 (:155 a :157). A
  lacuna é o mecanismo, não a regra;
- **B4 — o dado ao provedor:** o dono forte é a ADR-013 §8 (:185 a :188), *"o texto da mensagem, sem
  nome e sem telefone"*, que a v3 não citava; e *"coordenada nunca"* dizia mais que o §12, que só diz
  que a coordenada não é gravada nem logada;
- **B5 — as conversas de prova:** a v3 oferecia *"reais anonimizadas pela ADR-013"*. A ADR-013 diz o
  contrário: o conteúdo da conversa é **excluído, não anonimizado** (:156 a :158);
- **B6 — a busca da linha 140:** *"[Aa]ssistente"* não casa *ASSISTIDO*, e não tinha controle. Passa
  a `grep -il "^# .*assist"`, com o controle de *canal*;
- **B7 — o censo:** *"nenhum documento decide"* não tinha comando. Passa a ter, na §2 e na proposta;
- **B8 — a P4:** dizia que o `conversa.md` não fala de *"instruções"*, e a :195 fala. A P4 sai da
  palavra.

**A v3 foi parada antes de escrever.** Ela não se guarda: o `RELATORIO.md` desta rodada diz que
existiu e por que parou.

**A v3 é a v2 reensaiada sobre `e1e7006`**, com o `conversa.md` aberto seção por seção contra cada
linha da proposta. *Nenhuma decisão mudou.* O que mudou:

- **uma citação forte demais:** a proposta dizia que nome e telefone *"não vão"* ao provedor; o §12
  diz *"não precisam ir"*. Passa a citar;
- **uma frase errada sobre os invariantes:** a 3.1 dizia que o V1, o V5 e o V10 *"valem para a
  `Proposta`"*. Só o V1 é trava do tipo; o V5 é o piso de termos, que não pega a pergunta sem eles;
  o V10 é regra sem mecanismo sobre o texto livre;
- **a medição da §3 da proposta** dizia *"no PRD ou nas ADRs"* sem comando que medisse; passa a
  dizer o que a §2 mede;
- **dois cuidados na §4**, de uma revisão que o Rafael trouxe: o filtro de saída deixa passar
  paráfrase, e o modelo de frase só fecha a lacuna se nenhuma variável vier do modelo; e as
  ferramentas que o modelo chama — pela biblioteca ou por MCP — são o grafo de agente por outra porta;
- **a linha 140** com a data na coluna 4 e a coluna 5 no nome da seção onde cai, *"O que o fecha"* —
  os defeitos 170 e 171 da R-18, que este pacote repetia —, escrita por um script, como a R-21.

**A v2 era a v1 com um candidato a mais na §4 da proposta**, pedido pelo Rafael em 23/11: o adaptador
da `InterpretacaoPort` — o Spring AI ou o LangChain4j —, só como adaptador, nunca como grafo de
agente. *Nenhuma decisão.*

⚠ **A pasta `r20/` tem de ter este arquivo, `APLICAR-r20-v7-o-harness-do-assistente.md`, e nenhum
outro `APLICAR-`**: se uma versão anterior também estiver lá, pare.

**O Rafael perguntou em 23/11 se o projeto tem papel de agent harness.** Tem em dois sentidos: o
repositório já configura o harness do agente que **constrói** o projeto — o `CLAUDE.md`, as skills,
a guarda do Bash, os três subagentes, o razão —; e o **produto** vai ter um agente no marco 9, a
interpretação automática da conversa, que precisa de um harness próprio.

**Uma correção minha, antes:** eu disse ao Rafael que as regras desse segundo harness estavam
*"espalhadas em premissas e ADRs"*. **Não estão:** o `docs/dominio/conversa.md` já desenha quase
todo ele — o que o modelo pode fazer (§4), a fronteira de confiança (§4.1), a `Proposta` sem campo
de valor (§10), a via de escape no modo determinístico (§3), o humano no laço com o piso da alergia
(§6), o orçamento (§7), o dado mínimo ao provedor (§12) e doze invariantes (§15). *Uma proposta que
repetisse isso seria a segunda cópia de uma regra — e duas cópias divergem.*

**O que esta rodada faz:** põe em `docs/propostas/` uma proposta curta que **aponta** para o
`conversa.md` e lista as **quatro lacunas** que nenhum documento decide — medidas num clone de
`4819195`, e de novo num de `e1e7006`:

1. **quem escreve o texto que o cliente lê** no modo `ASSISTIDO` — as travas estão na `Proposta`, e
   o texto livre passa por fora delas;
2. **como se sabe que o assistente piorou** — nenhum conjunto de conversas de prova;
3. **que versão respondeu** — nada guarda o modelo e as instruções por turno;
4. **a mensagem que tenta mandar no modelo** — a fronteira do §4.1 segura valor e identificador, e
   não está escrito o que segura o resto.

Com **um gatilho** — *a primeira rodada que desenhar o modo `ASSISTIDO`* — e a linha **140** no
razão. **Nenhum código; nada se constrói antes do marco 9.**

⚠ **Texto. Nenhum código.** ⚠ **A `metodo-delivery-platform` vale** — o revisor de pacote roda
antes do primeiro comando.

⚠ **Esta rodada vem DEPOIS da R-19**, que escreve a linha 139.

---

## §0 · Antes de tudo

```bash
git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A r20/ r20/proposta/
ls r20/APLICAR-*.md
echo "== controles (têm de achar, são da R-19):"
ls docs/propostas/
grep -c "^| 139 " docs/dividas.md
grep -c "^| 140 " docs/dividas.md
gh run list --repo rafael-albuquerque07/delivery-platform --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
node scripts/razao.mjs
```

- O `main` em **`a34b938`** (a R-19).
- O `ls r20/APLICAR-*.md` mostra **só** `r20/APLICAR-r20-v7-o-harness-do-assistente.md`.
- `docs/propostas/` tem **as três** de antes — a fiscal, a do SaaS e a do cardápio por link — e não
  esta.
- A linha 139 existe (**`1`**) e a 140 não (**`0`**). **Se não, a R-19 não foi aplicada: pare.**
- No `gh`, os treze workflows, **nenhum vermelho**. A saída do `razao.mjs` é o **antes** da §4.

---

## §1 · As premissas

**Medidas num clone de `a34b938`** (a R-19), com o `conversa.md`, o PRD e a ADR-013 abertos inteiros
contra cada linha da proposta. O script da §3.2 rodou nesse clone, sobre a linha 139 de verdade: a
140 entrou, o recorte subiu **1**, a segunda passada ficou em **28**. A §2 reconfere na sua máquina.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | A regra *"A conversa entende. O sistema decide."* abre o `conversa.md` | `conversa.md`:12 |
| P2 | As seções que a proposta cita estão onde ela diz: §3, §4, §4.1, §5, §6, §7, §10, §12, §15, §16 | os títulos, no clone |
| P3 | Nenhum trecho do `conversa.md` decide quem redige a frase ao cliente no modo `ASSISTIDO`; os *templates* que ele cita são os da Meta, para fora da janela de 24 horas (§8) | `conversa.md` lido inteiro no clone |
| P4 | Nenhum documento de domínio, de operação, o PRD nem as ADRs fala de *prompt*, *versão do modelo* ou *injeção* | o censo da §2: vazio |
| P5 | Nenhuma ADR tem *assist* nem *interpreta* no título, em qualquer caixa | a busca da §2, com o controle de *canal* |
| P6 | O PRD mede os pedidos concluídos sem intervenção e alerta o laço de conversa | `PRD.md`:358 e :384 |
| P7 | O §12 diz que nome e telefone *"não precisam ir"* ao provedor | `conversa.md`, a linha *Interpretação* do §12 |
| P8 | A linha 139 cai na seção *"## Não"* do razão, cuja coluna 5 se chama *"O que o fecha"* | `docs/dividas.md`, o título da seção e o cabeçalho da tabela |
| P9 | O §4 proíbe informar preço e responder sobre ingrediente; o §5 tira o resumo da cotação; o §6 detecta o G1 por botão e por texto, o G2 por contador, o G3 por comparação no sistema, e põe o piso antes do modelo, que só soma | `conversa.md`:113, :116, :155 a :157, :174 a :197, :195 |
| P10 | A ADR-013 §8 diz o que sai ao provedor, e a §6 diz que o conteúdo da conversa é excluído, não anonimizado | ADR-013:185 a :188 e :156 a :158 |

---

## §2 · As medições

```bash
sed -n 12p docs/dominio/conversa.md
grep -n "^## \|^### 4.1" docs/dominio/conversa.md | cut -c1-80
grep -rli "prompt\|versão do modelo\|injeção" docs/dominio docs/PRD.md docs/architecture/decisions docs/operacao; echo "censo=$?"
echo "== controle (tem de dar 1):"; grep -c "Injeção por construtor" CLAUDE.md
sed -n 176,179p docs/dominio/conversa.md; sed -n 183,184p docs/dominio/conversa.md
grep -n -i "template" docs/dominio/conversa.md | cut -c1-100
grep -il "^# .*assist" docs/architecture/decisions/*.md; echo "assist=$?"
grep -il "^# .*interpreta" docs/architecture/decisions/*.md; echo "interpreta=$?"
echo "== controle (tem de achar):"; grep -l "^# .*[Cc]anal" docs/architecture/decisions/*.md
sed -n 358p docs/PRD.md | cut -c1-110; sed -n 384p docs/PRD.md | cut -c1-110
sed -n 113p docs/dominio/conversa.md; sed -n 116p docs/dominio/conversa.md; sed -n 195p docs/dominio/conversa.md
sed -n 95p docs/dominio/conversa.md; sed -n 203,204p docs/dominio/conversa.md; sed -n 216,217p docs/dominio/conversa.md; sed -n 454p docs/dominio/conversa.md
grep -n "jar resolvido" CLAUDE.md | cut -c1-140
sed -n 185,188p docs/architecture/decisions/ADR-013-*.md; sed -n 156,158p docs/architecture/decisions/ADR-013-*.md
sed -n 84p docs/architecture/decisions/ADR-013-*.md | cut -c1-140; sed -n 245,246p docs/architecture/decisions/ADR-013-*.md; sed -n 209p docs/dominio/conversa.md
grep -n "Nome e telefone não precisam ir" docs/dominio/conversa.md | cut -c1-60
grep -n "^## Não\|^## Dívidas sem gatilho" docs/dividas.md; grep -n "^| 139 " docs/dividas.md | cut -c1-40
```

- A regra na linha 12; os títulos das seções nos lugares que a proposta cita.
- `censo=1`. Os *templates* só no §7 e no §8 — os da Meta.
- `assist=1` e `interpreta=1`; o controle acha ADRs com *canal* no título. A frase do §12, uma linha.
- O PRD:358 e :384; o §4, o §6 e a camada do modelo (:195); a ADR-013 §8 e §6.
- A linha 139 entre o título *"## Não"* e o de *"Dívidas sem gatilho escrito"*: a 140 cai na mesma
  seção.
- **Cada citação da proposta tem de dizer o que a §1 diz que ela diz.** Se uma seção tiver mudado de
  número, troque na proposta e diga no relatório. Se o `conversa.md` tiver ganhado regra sobre alguma
  das quatro lacunas, **pare**: a lacuna não existe mais.

---

## §3 · O que se escreve

### §3.1 · A proposta

```bash
cp r20/proposta/o-harness-do-assistente.md docs/propostas/
sed -i "s|<<DATA>>|$(date +%d/%m/%Y)|" docs/propostas/o-harness-do-assistente.md
grep -c "<<" docs/propostas/o-harness-do-assistente.md
```

O último comando tem de dar `0`. **Não mude o texto**, salvo um número de seção que a §2 achar em
outro lugar.

### §3.2 · A linha 140 do razão — pelo script

```bash
node r20/razao-r20.mjs "$(date +%d/%m/%Y)" "$(git rev-parse --short HEAD)"
grep -n "^| 140 " docs/dividas.md | cut -c1-200
```

**Leia o script antes de rodar.** Ele lê o gatilho da seção da proposta e escreve a linha 140 depois
da 139, no formato de cinco colunas da R-17:

| Coluna | O que vai |
|---|---|
| *Onde* | `` `docs/propostas/o-harness-do-assistente.md`, seção "Gatilho escrito" `` |
| *O gatilho, copiado* | o parágrafo da seção, entre aspas e em itálico, com o negrito |
| *O que se procurou* | nenhum documento decide as quatro lacunas da §3 da proposta. **Reverifica com:** `grep -rl -e "prompt" -e "Prompt" -e "injeção" -e "Injeção" -e "versão do modelo" docs/dominio docs/PRD.md docs/architecture/decisions docs/operacao` — medido em `<data>`, na R-20: vazio; e `grep -il "^# .*assist" docs/architecture/decisions/*.md`, vazio, com `"^# .*canal"` achando |
| *O que o fecha* | as quatro lacunas viram decisão numa ADR, antes do primeiro turno interpretado por modelo |

E acompanha o cabeçalho: a linha 3 ganha *"e na R-20, sobre `<commit>` mais a proposta do harness do
assistente"*; a frase *"A conta, em …, na …:"* passa a esta data e à R-20; o recorte, as vindas do
recorte, as que contam e a frase das numeradas sobem **1**. Cada troca casa uma vez só, ou nada é
escrito; e ele **para** se a 139 não existir, se a 140 já existir, ou se a frase das numeradas não
disser 139.

⚠ **Nenhum `|` dentro das células** — o script confere.

⚠ **A regra 15:**

```bash
grep -rn "o-harness-do-assistente" docs --exclude-dir=rodadas | cut -c1-120
```

Tem de achar **só** a linha 140 do razão.

⚠ **Nenhum texto novo usa as formas da segunda passada nem cita na prosa o título da seção de
gatilhos.** *Medido: a proposta não usa nenhuma.*

---

## §4 · O razão — **previsão**

| | o que a R-19 deixou | depois |
|---|---|---|
| o recorte estreito devolve | *N* | **N + 1** |
| linhas vindas do recorte | *V* | **V + 1** |
| segundos gatilhos dentro de uma seção | *S* | **S** |
| linhas que contam | *C* | **C + 1** |
| linhas numeradas | *139* | **140** |
| a segunda passada | *P* | **P** |

*Se as rodadas da fila saíram como previstas: 115 → 116, 60 → 61, 136 → 137, 139 → 140, e a segunda
passada 28.* ⚠ **Se qualquer diferença sair outra, pare.**

---

## §5 · O relatório e o commit

**O relatório:** o §0; as saídas da §2; a linha 140 como ficou; a conciliação antes e depois; a
busca da regra 15; a conta do razão.

**O passo 12:** a pasta `docs/rodadas/R-20/`, com o pacote, o script e o `RELATORIO.md`, e as duas
conferências de caminho de máquina e de token.

**Um commit**, com a proposta, o `docs/dividas.md` e a pasta da rodada:

```
docs: a proposta do harness do assistente, com o gatilho no modo ASSISTIDO
```

Confira com `git diff --cached --name-only` — **duas linhas fora de `docs/rodadas/R-20/`**. A pasta
da rodada entra no mesmo commit (passo 12 do `aplicar-rodada.md`), com as duas conferências de
caminho de máquina e de token. E `git push`. A pasta `r20/` vai para `_to_delete/r20-aplicada`.
