# R-19 v6 — o cardápio por link, guardado como proposta com gatilho

**A v6 é a v5 com três frases que a v4 escreveu e as fontes não dizem**, achadas pelo revisor de
pacote. *Nenhuma decisão mudou, e o razão é o mesmo.* As três são minhas: na v4, reescrevi a partir
do resumo de um achado, sem abrir as fontes inteiras.

- **a leitura:** a v4 dizia que a vitrine esbarrava no token da porta da ADR-018. A porta que existe
  é a da **cotação** (ADR-088:27), e a ADR-068, na emenda de 22/11 (:160), diz que *"a leitura do
  cardápio para o canal segue sem rota"*. A vitrine não esbarra numa porta: a leitura não existe, e
  nasce com o 7a — pública, se a vitrine a usar;
- **o recorte do 7a:** a v4 dizia que a ADR-075 o declara fechado e que a vitrine entraria por
  emenda. A ADR-075 deixa aberta a pergunta *"O recorte da §1 está certo?"* (:108), e a emenda de
  17/11 a mantém aberta (:132): a vitrine entra **por essa pergunta**;
- **a identidade de serviço:** a v4 dizia *"quem já vai ter identidade de serviço no 7a"*. A
  ADR-054 deixa dois ramos abertos (:118 e :119) — a cotação fora de `/internal/`, ou `/internal/`
  com duas espécies —, e a ADR-088 só diz que o canal *"precisa de outro caminho"*. A proposta passa
  a citar a contradição, sem escolher ramo.

**E três menores:** a rota pública do convite é da ADR-069 §2 (a ADR-070 é a tela); o comando do
limite de taxa ganha controle; e o §0 diz o commit de partida.

**A v5 foi parada antes de escrever.** Ela, a v3 e a v4 não se guardam: o `RELATORIO.md` desta
rodada diz que existiram e por que pararam.

**A v5 é a v4 com três pontos que o agente deixou no relatório da v3 parada**, para o revisor não
parar de novo neles. *Nenhuma decisão mudou, e o razão é o mesmo da v4.*

- **o preço da vitrine:** a v3 e a v4 diziam *"por alguns minutos"*; o `conversa.md`:326 diz que a
  listagem pode servir dado *"de segundos atrás"*. Passa a citar, com a ressalva da invalidação que
  falha;
- **o limite de taxa:** a frase *"o gateway não tem um"* ganha o comando que a mostra, na §2;
- **a linha da conta que o git não conhece:** entre a cópia da proposta e o commit, o `razao.mjs`
  mostra a proposta como arquivo que o git não conhece. A §4 passa a prever.

**A v3 foi parada antes de escrever** (os três achados do revisor, que a v4 trouxe). Ela não se
guarda: o `RELATORIO.md` desta rodada diz que existiu, até onde foi e por que parou.

**A v4 é a v3 com três achados do revisor de pacote**, que o Rafael mandou corrigir numa versão nova
em vez de no lugar. *Nenhuma decisão mudou.* Os três são meus:

- **a vitrine no 7a contra a ADR-075:** o recorte do 7a é a lista fechada da ADR-075 §1 (:44 a :52),
  e a :131 diz que o que mudou foi quando, *"não o que ele contém"*. A vitrine não está na lista, e a
  v3 não citava a ADR-075. A proposta passa a dizer que a ADR do 7a emenda a ADR-075 §1;
- **a leitura pela porta da ADR-018:** essa porta é interna e pede o token do portador (ADR-068:34,
  ADR-088:76 a :79), e a cotação sem portador espera a identidade de serviço da linha 48. Uma página
  pública sem token precisa de rota pública nova ou dessa identidade, e qualquer das duas emenda a
  frase da ADR-068;
- **o aplicativo de consumidor:** a :339 recusa o aplicativo **nativo**, que compete por instalação;
  sem a palavra, a própria vitrine web pareceria contrariá-la.

**E dois menores:** a linha 139 procura também *"Vitrine"* no título das ADRs, e o Muse Image fica
marcado como fato externo não conferido aqui.

**O gatilho fica na forma das linhas 135 e 138** — *"a primeira rodada que desenhar o 7a"* —, por
decisão do Rafael. O revisor apontou que o teste do `README.md` das decisões (:152) diria que não é
gatilho, como a ADR-075 e a ADR-083 disseram das suas; mas a ADR-072 §1 dá *"o `order` ganhar
código"* como condição que vale, e as linhas 135 e 138 já aceitaram a forma. **A contradição é do
método, e vai para uma rodada de método** — esta não a resolve.

**A v3 era a v2 reensaiada sobre `e1e7006`**, com cada linha citada aberta de novo. *Nenhuma decisão
mudou.* O que mudou:

- **quatro números de linha do PRD**, que a P-7 empurrou uma linha para baixo: a H8.1 em :290 e
  :291, o marketplace do §7 em :336, o aplicativo de consumidor em :339;
- **um cuidado na leitura:** o preço da vitrine não é o confirmado — a conversa cota de novo
  (`PRICE_CHANGED`) —, mas o cache curto mostra por alguns minutos um preço que a loja já trocou, e
  a oferta precisa tem peso para o consumidor;
- **uma frase imprecisa:** *"o front é a PWA da ADR-016"* — o front de hoje é o mínimo, a 15.A; a PWA
  é a 15.B;
- **a linha 139** com a data na coluna 4 e a coluna 5 no nome da seção onde cai, *"O que o fecha"* —
  os defeitos 170 e 171 da R-18, que este pacote repetia —, escrita por um script, como a R-20 v3 e
  a R-21.

**A v2 era a v1 com um candidato a mais na §4 da proposta**, pedido pelo Rafael em 27/11: **a imagem
do produto** — a foto real do comerciante como padrão, e a geração por IA só para tratar a foto real,
para arte identificada como ilustração ou para imagem genérica de categoria, nunca no lugar da foto
do produto. *Nenhuma decisão:* é candidato para a ADR do 7a.

⚠ **A pasta `r19/` tem de ter este arquivo, `APLICAR-r19-v6-o-cardapio-por-link.md`, e nenhum outro
`APLICAR-`**: se uma versão anterior também estiver lá, pare.

**O Rafael perguntou em 23/11 como vender o produto**, e se ele pode ter um cardápio digital que o
comerciante divulgue pelo WhatsApp. **A resposta, conferida contra o repositório:** pode, numa forma
só — **a vitrine de uma loja, com o botão que abre a conversa**. O pedido continua nascendo na
conversa (P4, ADR-006), e o link é de uma loja, nunca uma lista de lojas (P3, §7 do PRD).

**O Rafael escolheu:**

1. **a forma** — a vitrine com o botão *"Pedir no WhatsApp"*; a outra, *o cliente monta no link e
   manda a mensagem pronta*, fica registrada como **recusada**: é carrinho com outro nome;
2. **o momento** — **no 7a, junto com o canal**, na ordem da ADR-083. As três anotações *"Entra a
   partir do 7a"* do PRD — a imagem, o rascunho escondido, o esgotado não oferecido — continuam.

**O que esta rodada faz:** põe a proposta em `docs/propostas/`, como a R-15 e a R-17, com **um
gatilho** — *a primeira rodada que desenhar o 7a* —, e a linha **139** no razão. **Nenhum código, e
nada se constrói antes do 7a** — e o marco 1 continua aberto.

**Escrita depois da lição da R-17:** cada linha que a proposta cita foi aberta num clone de `4819195`
antes de ser escrita, e de novo num de `e1e7006`; a §2 reconfere todas.

⚠ **Texto. Nenhum código.** ⚠ **A `metodo-delivery-platform` vale** — o revisor de pacote roda
antes do primeiro comando.

⚠ **Esta rodada vem DEPOIS da R-18**, que escreve a linha 138. A S-10, a P-7 e as auditorias não
mexem no razão.

---

## §0 · Antes de tudo

```bash
git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A r19/ r19/proposta/
ls r19/APLICAR-*.md
echo "== controles (têm de achar, são da R-17 e da R-18):"
ls docs/propostas/
grep -c "^| 138 " docs/dividas.md
grep -c "^| 139 " docs/dividas.md
gh run list --repo rafael-albuquerque07/delivery-platform --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
node scripts/razao.mjs
```

- O `main` em **`e1e7006`** (a R-18).
- O `ls r19/APLICAR-*.md` mostra **só** `r19/APLICAR-r19-v6-o-cardapio-por-link.md`.
- `docs/propostas/` tem **as duas** de antes — `emissao-fiscal-onde-mora-o-certificado.md` e
  `o-que-falta-para-operar-como-saas.md` — e não esta.
- A linha 138 existe (**`1`**) e a 139 não (**`0`**). **Se não, a R-18 não foi aplicada: pare.**
- No `gh`, os treze workflows, **nenhum vermelho**. A saída do `razao.mjs` é o **antes** da §4.

---

## §1 · As premissas

**Medidas num clone de `e1e7006`** (a R-18). O script da §3.2 rodou nesse clone: a linha 139 entrou
na seção *"## Não"*, o recorte subiu **1**, a segunda passada ficou em **28**. A §2 reconfere na sua
máquina.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | O `PRD.md`:9 diz que a funcionalidade que vende não é o cardápio digital; o :11, que não somos marketplace; o §7, em :336 e :339, recusa marketplace e aplicativo de consumidor | lido no clone |
| P2 | A H8.1 põe o cardápio do canal numa lista interativa com botões, num número por loja (:290, :291); a imagem, o rascunho e o esgotado entram a partir do 7a (:154, :157, :162) | lido no clone |
| P3 | A ADR-006 §1 diz que não existe carrinho; a linha da P4 do `premissas-do-front.md` proíbe carrinho e checkout em passos | ADR-006:44; `premissas-do-front.md`:27 |
| P4 | A linha 69 do razão diz que o cardápio de quem compra entra pela porta da ADR-018; a ADR-018 fala de cache curto para o catálogo público | `dividas.md`, linha 69; ADR-018:129 e :130 |
| P5 | A página do convite é a precedente de página pública neste front, e o gateway tem a rota pública de leitura dela | ADR-070 §4 (:89); `premissas-do-front.md`:66; o `SecurityConfig` do gateway, o `GET` de `/api/v1/convites/*` |
| P6 | A linha 16 do razão pede o limite de taxa no primeiro ambiente exposto | ADR-012:92–97, o gatilho que a linha 16 cita |
| P7 | Nenhuma ADR tem *link* no título; três têm *cardápio* | `grep -l` pelo título, no clone |
| P8 | O `conversa.md` trata o cardápio como vitrine, não contrato, e a conversa reconfirma o preço que mudou | `conversa.md`:326 e :160 |
| P10 | O recorte do 7a é o da ADR-075 §1, e a pergunta 1 dela, *"O recorte da §1 está certo?"*, continua aberta | ADR-075:44 a :52, :108, :131 e :132 |
| P11 | A leitura do cardápio para o canal não tem rota; o que a porta da ADR-018 tem em código é a cotação, com portador | ADR-068:160; ADR-088:27 |
| P14 | O canal sem portador tem uma contradição aberta, com dois ramos | ADR-054:118 e :119; razão, linha 48 |
| P15 | A rota pública do convite foi decidida na ADR-069 §2 | o título da §2 da ADR-069 |
| P12 | A :339 do PRD recusa o aplicativo **nativo** para o consumidor | `PRD.md`:339 |
| P13 | Nenhuma ADR tem *vitrine* no título | `grep -l` pelo título, no clone |
| P9 | A linha 138 está na seção *"## Não"* do razão, cuja coluna 5 se chama *"O que o fecha"* | `docs/dividas.md`, o título da seção e o cabeçalho da tabela |

---

## §2 · As medições

```bash
sed -n 9p docs/PRD.md | cut -c1-120; sed -n 11p docs/PRD.md | cut -c1-80
sed -n 336p docs/PRD.md | cut -c1-80; sed -n 339p docs/PRD.md | cut -c1-80
sed -n 290,291p docs/PRD.md; sed -n 154p docs/PRD.md | cut -c1-60; sed -n 157p docs/PRD.md; sed -n 162p docs/PRD.md | cut -c1-100
sed -n 44p docs/architecture/decisions/ADR-006-*.md; sed -n 27p docs/front/premissas-do-front.md | cut -c1-100
grep -n "^| 69 \|^| 16 " docs/dividas.md | cut -c1-140
sed -n 129,130p docs/architecture/decisions/ADR-018-*.md
sed -n 89p docs/architecture/decisions/ADR-070-*.md; sed -n 66p docs/front/premissas-do-front.md | cut -c1-90
grep -n "convites/\*" backend/infra/gateway/src/main/java/com/deliveryplatform/gateway/security/SecurityConfig.java
sed -n 92,97p docs/architecture/decisions/ADR-012-*.md
grep -l "^# .*[Ll]ink" docs/architecture/decisions/*.md; echo "link=$?"
echo "== controle (tem de achar):"; grep -l "^# .*[Cc]ardápio" docs/architecture/decisions/*.md
sed -n 326p docs/dominio/conversa.md | cut -c1-90; sed -n 160p docs/dominio/conversa.md
sed -n 44,52p docs/architecture/decisions/ADR-075-*.md; sed -n 108p docs/architecture/decisions/ADR-075-*.md; sed -n 131,132p docs/architecture/decisions/ADR-075-*.md
sed -n 160p docs/architecture/decisions/ADR-068-*.md; sed -n 27p docs/architecture/decisions/ADR-088-*.md
sed -n 118,119p docs/architecture/decisions/ADR-054-*.md
grep -n "^### 2\." docs/architecture/decisions/ADR-069-*.md
grep -n "^| 48 " docs/dividas.md | cut -c1-120
grep -l "^# .*[Vv]itrine" docs/architecture/decisions/*.md; echo "vitrine=$?"
grep -rn "RequestRateLimiter" backend/infra/gateway/src; echo "limite=$?"
echo "== controle (tem de achar):"; grep -c "permitAll" backend/infra/gateway/src/main/java/com/deliveryplatform/gateway/security/SecurityConfig.java
grep -n "^## Não\|^## Dívidas sem gatilho" docs/dividas.md; grep -n "^| 138 " docs/dividas.md | cut -c1-40
```

- **Cada linha tem de dizer o que a §1 diz que ela diz.** Se alguma tiver mudado de lugar, troque o
  número na proposta e diga no relatório. Se tiver mudado de **sentido**, pare.
- `link=1`; o controle acha **três** ADRs.
- A vitrine do §10 e o `PRICE_CHANGED` do §5 do `conversa.md`.
- A lista da ADR-075 §1 sem vitrine; a pergunta 1 (:108); a emenda que a mantém aberta (:132). A
  leitura sem rota (ADR-068:160); a cotação na URL da loja (ADR-088:27); os dois ramos da ADR-054.
  O título *"### 2. A página do convite é pública"* da ADR-069. `vitrine=1`; `limite=1`, e o controle
  acha o `permitAll`.
- A linha 138 entre o título *"## Não"* e o de *"Dívidas sem gatilho escrito"*: a 139 cai na mesma
  seção.

---

## §3 · O que se escreve

### §3.1 · A proposta

```bash
cp r19/proposta/o-cardapio-por-link.md docs/propostas/
sed -i "s|<<DATA>>|$(date +%d/%m/%Y)|" docs/propostas/o-cardapio-por-link.md
grep -c "<<" docs/propostas/o-cardapio-por-link.md
```

O último comando tem de dar `0`. **Não mude o texto**, salvo um número de linha que a §2 achar em
outro lugar.

### §3.2 · A linha 139 do razão — pelo script

```bash
node r19/razao-r19.mjs "$(date +%d/%m/%Y)" "$(git rev-parse --short HEAD)"
grep -n "^| 139 " docs/dividas.md | cut -c1-200
```

**Leia o script antes de rodar.** Ele lê o gatilho da seção da proposta e escreve a linha 139 depois
da 138, no formato de cinco colunas da R-17:

| Coluna | O que vai |
|---|---|
| *Onde* | `` `docs/propostas/o-cardapio-por-link.md`, seção "Gatilho escrito" `` |
| *O gatilho, copiado* | o parágrafo da seção, entre aspas e em itálico, com o negrito |
| *O que se procurou* | nenhuma ADR decide o cardápio por link. **Reverifica com:** `grep -l "^# .*[Ll]ink" docs/architecture/decisions/*.md` — medido em `<data>`, na R-19: vazio; com `"^# .*[Vv]itrine"`, vazio; com `"^# .*[Cc]ardápio"`, acha três |
| *O que o fecha* | a proposta vira ADR, com a forma e o momento já decididos, ou é recusada |

E acompanha o cabeçalho: a linha 3 ganha *"e na R-19, sobre `<commit>` mais a proposta do cardápio
por link"*; a frase *"A conta, em …, na …:"* passa a esta data e à R-19; o recorte, as vindas do
recorte, as que contam e a frase das numeradas sobem **1**. Cada troca casa uma vez só, ou nada é
escrito; e ele **para** se a 138 não existir, se a 139 já existir, ou se a frase das numeradas não
disser 138.

⚠ **Nenhum `|` dentro das células** — o script confere.

⚠ **A regra 15:**

```bash
grep -rn "o-cardapio-por-link" docs --exclude-dir=rodadas | cut -c1-120
```

Tem de achar **só** a linha 139 do razão — a proposta não cita o próprio nome.

⚠ **Nenhum texto novo usa as formas da segunda passada nem cita na prosa o título da seção de
gatilhos.** *Medido: a proposta não usa nenhuma.*

---

## §4 · O razão — **previsão**

| | o que a R-18 deixou | depois |
|---|---|---|
| o recorte estreito devolve | *N* | **N + 1** |
| linhas vindas do recorte | *V* | **V + 1** |
| segundos gatilhos dentro de uma seção | *S* | **S** |
| linhas que contam | *C* | **C + 1** |
| linhas numeradas | *138* | **139** |
| a segunda passada | *P* | **P** |

*Se as rodadas da fila saíram como previstas: 114 → 115, 59 → 60, 135 → 136, 138 → 139, e a segunda
passada 28.* ⚠ **Se qualquer diferença sair outra, pare.**

*Entre a cópia da proposta e o commit, a linha "dessas, em arquivo que o git não conhece" do
`razao.mjs` mostra também `docs/propostas/o-cardapio-por-link.md` (1), além das três de
`frontend/.tsbuild/`. Depois do `git add`, volta a ser só as três.*

---

## §5 · O relatório e o commit

**O relatório:** o §0; as saídas da §2; a linha 139 como ficou; a conciliação antes e depois; a
busca da regra 15; a conta do razão.

**O passo 12:** a pasta `docs/rodadas/R-19/`, com o pacote, o script e o `RELATORIO.md`, e as duas
conferências de caminho de máquina e de token.

**Um commit**, com a proposta, o `docs/dividas.md` e a pasta da rodada:

```
docs: a proposta do cardápio por link, com o gatilho no 7a
```

Confira com `git diff --cached --name-only` — **duas linhas fora de `docs/rodadas/R-19/`**. A pasta
da rodada entra no mesmo commit (passo 12 do `aplicar-rodada.md`), com as duas conferências de
caminho de máquina e de token. E `git push`. A pasta `r19/` vai para `_to_delete/r19-aplicada`.
