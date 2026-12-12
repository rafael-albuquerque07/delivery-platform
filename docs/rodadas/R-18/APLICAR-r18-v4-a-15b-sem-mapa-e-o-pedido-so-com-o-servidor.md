# R-18 — a PWA da 15.B sem mapa, e o pedido só nasce com o servidor

**A v2 era a v1 com a S-8 aplicada antes** (regras 17 e 18 do `escrever-rodada.md`): as duas buscas da §2 e da regra 15 passam a um padrão só, com `--exclude-dir=rodadas` — medido no clone: a mesma saída da v1; a P2 aponta a busca em vez de repeti-la. *Nenhuma decisão mudou.*

**A v3 é a v2 com o que a R-17 v2 ensinou**, sem nenhuma decisão nova: a previsão de exemplo da §4 dizia segunda passada 29 — é 28 desde a M3-2 —; e o commit conta quatro arquivos **fora** de `docs/rodadas/R-18/`, que o passo 12 põe no mesmo commit; e o §0 confere a versão. *Nenhuma decisão mudou na v3.*

**A v4 é a v3 reensaiada inteira sobre `b77b5e5`, depois da P-7** — não só o script: cada previsão, cada premissa e cada citação da emenda. *Nenhuma decisão mudou.* O que mudou: as linhas do PRD na P3 (a P-7 acrescentou uma linha antes delas: :340 e :404); a previsão da primeira busca da §2, que listava o índice das decisões, e ele não aparece; e a citação das ADRs na emenda, que punha a ADR-018 apoiando o *"sem cache"* — a ADR-018 sugere cache curto para o catálogo público (:129); quem decide o *"sem cache"* é a ADR-034, e a 088 o aplica à cotação. E o `frontend/README.md` dizia que o offline guarda *"o rascunho"* — palavra que a ADR-006 dá ao rascunho do pedido, que pertence à conversa —: passa a dizer *"o que a pessoa digitou"*, como a emenda.

⚠ **A pasta `r18/` tem de ter este arquivo, `APLICAR-r18-v4-a-15b-sem-mapa-e-o-pedido-so-com-o-servidor.md`, e nenhum outro `APLICAR-`**: se a v3 ou a v2 também estiver lá, pare.

**O front deste produto vai ser uma PWA** — a ADR-016 o decidiu em duas entregas: a **15.A**, o front
mínimo, que é o que existe e o que o marco 3 constrói; e a **15.B**, a PWA completa, **depois do
marco 6** — manifest, service worker, cache, offline, fila local, push.

**Conferida contra o repositório em 20/11, a lista da 15.B tem dois problemas:**

1. **Ela põe "mapa"** — e o `frontend/README.md` nomeia *MapLibre/Leaflet*. O mapa deste produto é
   do **marco 11**, condicionado pelo §7 do PRD; a P5 proíbe o mapa da taxa; e o `CLAUDE.md`
   proíbe guardar coordenada. *Não é frase falsa no sentido estrito — o PRD guarda um mapa para o
   marco 11 —, mas é o marco errado, e contra duas regras que valem até lá.*
2. **"Offline" e "fila local" não têm fronteira escrita.** Uma PWA offline tenderia a montar o
   pedido sem rede e mandar depois — e aqui o preço e as condições vêm **no instante**, sem cache
   (ADR-018, ADR-034, ADR-087, ADR-088). Um pedido montado sem rede congelaria valor velho.

**O Rafael pediu em 20/11 para consertar os dois agora**, antes de a 15.B chegar.

**O que esta rodada faz:** uma emenda na ADR-016 — tira o mapa da 15.B, escreve que o offline guarda
a tela e não o pedido, e arma **um gatilho**, a primeira rodada da 15.B —; o mesmo ajuste no
`frontend/README.md`; a linha da ADR-016 no índice das decisões; e a linha **138** no razão.

⚠ **Texto. Nenhum código.** ⚠ **A `metodo-delivery-platform` vale** — o revisor roda antes do
primeiro comando.

⚠ **Esta rodada vem DEPOIS da R-17**: a R-17 ocupa as linhas 133 a 137 do razão, e esta escreve a
138. E a emenda cita a ADR-088, que é da M3-2. **Vem também depois da P-7** (`b77b5e5`), que mexeu no
mesmo índice das decisões, em outra linha: o script foi ensaiado depois dela.

---

## §0 · Antes de tudo

```bash
git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A r18/
ls r18/APLICAR-*.md
echo "== controle da S-8 (tem de dar 1):"; grep -c "^17\. " .claude/skills/metodo-delivery-platform/escrever-rodada.md
echo "== controles (têm de achar):"
grep -c "ADR-088" docs/architecture/decisions/README.md
ls docs/propostas/o-que-falta-para-operar-como-saas.md
grep -c "^| 137 " docs/dividas.md
```

- Os três controles têm de achar: **`1` ou mais**, o arquivo, e **`1`**. **Se algum falhar, a M3-2
  ou a R-17 não foi aplicada: pare.**
- O `ls r18/APLICAR-*.md` mostra **só** o arquivo da v4.
- O `main` em **`b77b5e5`**, ou depois dele só commits que não tocam a ADR-016, o `frontend/README.md`,
  o índice das decisões nem o `docs/dividas.md`.
- O `git status` só mostra pastas de pacote na raiz.

---

## §1 · As premissas

**Medidas num clone de `b77b5e5`** (a v3 tinha sido medida em `b275220`). O script da §3.1 foi
rodado nesse clone: 3 arquivos, 3 trocas e 1 emenda; o recorte subiu **1** — de 110 para 111 no
clone, que não tem `frontend/.tsbuild/`; na sua máquina, de 113 para 114 —, a segunda passada não se
moveu.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | A ADR-016 lista *"mapa"* na 15.B, na Decisão (linha 24) e na emenda de 29/09 (linha 63) | lido no clone |
| P2 | O `frontend/README.md` nomeia *MapLibre/Leaflet* na 15.B, e é o único outro lugar | a busca da §2 em `docs` e `frontend/README.md` no clone — **conferir** §2 |
| P3 | O mapa do produto é do marco 11, condicionado pelo §7 | `PRD.md`:340 (§7, *"entra apenas se houver operação que justifique"*) e :404; `entrega.md`:337 |
| P4 | A P5 proíbe o mapa da taxa, e o `CLAUDE.md` proíbe guardar coordenada | `premissas-do-front.md`:28; `CLAUDE.md`:349 |
| P5 | Nenhum documento escreve a fronteira do offline da 15.B | lido no clone: *"offline"* fora da proposta fiscal só aparece na lista da ADR-016 e do README |
| P6 | O front não tem manifest nem service worker | `find frontend -name "manifest*.json"` vazio fora de `node_modules`; `grep -rln "serviceWorker" frontend/src` vazio |
| P7 | A ADR-016 não tem linha no razão: o "depois do marco 6" é plano, não condição | `grep -n "ADR-016" docs/dividas.md` vazio no clone |
| P8 | Emenda escreve gatilho na forma `**Gatilho escrito:** …`, e o razão a cita como *"ADR-NNN, emenda de DD/MM/AAAA"* | ADR-012:245 e a linha 87 do razão |

---

## §2 · As medições

```bash
grep -rn -i "maplibre\|leaflet\|15\.B\|fila local" docs --exclude-dir=rodadas CLAUDE.md README.md frontend/README.md --include=*.md | cut -c1-180
grep -n "ADR-016" docs/dividas.md; echo "razao=$?"
find frontend -name "manifest*.json" -not -path "*/node_modules/*" -not -path "*/.tsbuild/*"
grep -rln "serviceWorker" frontend/src; echo "sw=$?"
echo "== controle (tem de achar):"; find frontend -maxdepth 1 -name "vite.config.*"
node scripts/razao.mjs 2>/dev/null; echo "script=$?"
```

- A primeira busca acha **sete linhas**: a ADR-016 (:9, :23, :63 e :64) e o `frontend/README.md`
  (:40, :42 e :43). *O índice das decisões não aparece — a v3 dizia que sim.* **Outro lugar: pare
  e diga.**
- `razao=1`; o `find` do manifest vazio; `sw=1`; o controle acha o `vite.config.ts`.
- O `razao.mjs` só existe se a S-6 já foi aplicada; se não, use os dois `grep` do cabeçalho do razão.

---

## §3 · O que se escreve

### §3.1 · A ADR-016, o `frontend/README.md` e o índice — pelo script

```bash
node r18/aplica-r18.js "$(date +%d/%m/%Y)"
git diff --stat
```

**Leia o script antes de rodar.** Três trocas e uma emenda; cada trecho antigo tem de casar uma
vez só, ou nada é escrito. **O corpo da ADR-016 fica como está** — as linhas 24 e 63 continuam
dizendo "mapa", e a emenda responde.

### §3.2 · A linha 138 do razão

**Como a linha 87** — o gatilho de uma emenda: cinco colunas, a referência *"ADR-016, emenda de
`<data do date>`"*, o gatilho palavra por palavra com o negrito do título, entre aspas e em itálico.

| | |
|---|---|
| **o que se procurou, e o comando de reverificar** | o front não tem manifest nem service worker. **Reverifica com:** `find frontend -name "manifest*.json" -not -path "*/node_modules/*" -not -path "*/.tsbuild/*"` — medido na R-18: vazio; `find frontend -maxdepth 1 -name "vite.config.*"` acha um |
| **o que dispara decide** | a pilha da 15.B reconferida contra as premissas do front, e o push do alerta de pedido novo |

⚠ **O cabeçalho do razão também acompanha:** a linha 3 ganha *"e na R-18, sobre `<commit>` mais a emenda de `<data>` à ADR-016"*, e a frase *"A conta, em …, na …:"* passa a dizer esta data e a R-18.

⚠ **Nenhum `|` dentro das células.** E a conciliação do cabeçalho, como a R-17 a deixou:

- o recorte **+1**;
- as **vindas do recorte +1** — a linha 138 é o primeiro e único gatilho da emenda;
- as **que contam +1**;
- as **numeradas +1**, e a frase *"A tabela tem N linhas numeradas…"* acompanha.

⚠ **A regra 15:**

```bash
grep -rn -i "maplibre\|leaflet" docs --exclude-dir=rodadas frontend/README.md | cut -c1-160
```

Tem de achar **só** a emenda nova da ADR-016, que cita o nome para dizer que ele sai. Outra
ocorrência: troque, ou pare e diga.

⚠ **Nenhum texto novo usa as formas da segunda passada.**

---

## §4 · O razão — **previsão**

| | o que a R-17 deixou | depois |
|---|---|---|
| o recorte estreito devolve | *N* | **N + 1** |
| linhas vindas do recorte | *V* | **V + 1** |
| segundos gatilhos dentro de uma seção | *S* | **S** |
| linhas que contam | *C* | **C + 1** |
| linhas numeradas | *137* | **138** |
| a segunda passada | *P* | **P** |

*Se as rodadas da fila saíram como previstas: 113 → 114, 58 → 59, 134 → 135, 137 → 138, e a segunda
passada 28* — o que a M3-2 deixou, e nenhuma rodada depois dela mexeu. ⚠ **Se qualquer diferença sair outra, pare.**

---

## §5 · O relatório e o commit

**O relatório:** o §0; as saídas da §2; o `git diff` dos quatro arquivos; a linha 138 como ficou; a
conciliação antes e depois; a busca da regra 15; a conta do razão.

**Um commit**, com a ADR-016, o `frontend/README.md`, o índice das decisões e o `docs/dividas.md`:

```
docs: a 15.B sem mapa, e o pedido da PWA só nasce com o servidor (ADR-016)
```

Confira com `git diff --cached --name-only` — **quatro linhas fora de `docs/rodadas/R-18/`**. A pasta
da rodada entra no mesmo commit (passo 12 do `aplicar-rodada.md`), com as duas conferências de
caminho de máquina e de token. E `git push`. A pasta `r18/` vai
para `_to_delete/r18-aplicada`.
