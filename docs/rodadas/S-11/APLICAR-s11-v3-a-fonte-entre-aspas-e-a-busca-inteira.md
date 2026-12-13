# S-11 v3 — a fonte entre aspas, a busca no repositório inteiro, e o teste de uma linha

**A v3 é a v2 com o resto do relatório da v1 parada**, conferido no repositório — a v2 saiu antes de
ele chegar:

- **a releitura das seções *"nenhum"*:** as dezesseis menções da linha *"menção que nega"* do razão.
  Só a 072, a 075 e a 083 se apoiavam no teste antigo; as outras não têm condição, ou têm instrução de
  permanência. A emenda da ADR-072 o diz;
- **onze linhas, e não dez,** usam *"a primeira rodada que…"*: faltava a **120**. E na R-19 o Rafael
  manteve a forma nas linhas 135 e 138; as 139 a 142 a repetiram depois;
- **a regra 19:** *"quatro rodadas"*, sem *"seguidas"* — a T-1 está no meio; a ADR-025 **:32, :33 e
  :42**; e a paráfrase do `conversa.md`:272 dita como o relatório da R-21 a diz, *"como se valesse só
  fora da janela"*;
- **a regra 20:** a linha 29 *"não era tratada"*, como diz a fonte;
- **a regra 15:** o comando exclui também a pasta do pacote na raiz; e a frase nova que casou na I-1
  veio do conserto no lugar, e não do pacote;
- **a regra 21** aponta para o dono da afirmação universal, a armadilha do `CLAUDE.md`:357;
- **a linha 143:** a coluna do que se procurou mede a rodada que desenha o 7a — nenhuma ADR com o 7a
  no título, com o controle que acha a ADR-075, entre três, por *"canal"* —, e não só a falta de código;
- **a §2:** a busca da regra 20 acha também as linhas 1 e 48 e a dívida da :291; nenhuma delas é da I-1.

**A v2 era a v1 com a decisão do Rafael e os seis achados do revisor de pacote**, de 13/12/2026. Os
sete são meus.

- **A — a decisão:** o Rafael decidiu **ceder o teste** de uma linha. A emenda da ADR-072 a registra
  com o nome dele; a v1 a dava como decidida sem registro;
- **B — as frases que o teste novo contradiz:** o `README.md` das decisões muda no lugar (:138 e
  :141); nas ADRs, cada frase fica com o motivo, numa tabela da emenda da ADR-072 — a 072 (:43, :49,
  :50, :76, :77, :115, :125 a :127, :148), a 071 (:225, :233), a 011 (:358), a 083 (:61) —, e o
  `metodo-das-rodadas.md`:77, que usa *"decisão nossa"* em outro sentido;
- **C — o `revisor-de-diff`**, item 12, busca no repositório inteiro, como a regra 15 nova;
- **D — a ADR-084 ganha emenda**, como em toda rodada de método da S-3 à S-10;
- **E — o exemplo da regra 21:** o erro foi o **12** do relatório da T-1 (:45), e não a P8 da I-1, que
  avisava do 15;
- **F — o limite do conserto no lugar** contradizia a própria frase: a T-1 trocou a frase do 400 no
  código e nos testes por `maos-`. O limite passa a ser o que cabe inteiro na pergunta;
- **G — o parêntese do `catalog`**, que a regra 19 usava de exemplo sem dizer que era texto de quem
  escreve os pacotes, e que continuava no código. A regra diz de quem era, e a S-11 o conserta no
  `SecurityConfig` do `catalog`. **Na mesma busca**, duas frases falsas do mesmo tipo, nos dois
  `SecurityConfig`: o do `merchant` dizia não ter rota pública, e tem a leitura do convite; e os dois
  diziam que o `/actuator/health` era a única exceção, e a documentação aberta também é.

**A v1 foi parada antes de escrever, e a v2 não chegou a rodar.** Nenhuma das duas se guarda.

**Rodada de método.** Nas cinco últimas rodadas, da R-19 à I-1, as versões paradas e os consertos no
lugar caíram quase todos em dois motivos, registrados no `RELATORIO.md` de cada uma em
`docs/rodadas/`:

- **uma frase escrita sem a fonte aberta**, ou a partir do resumo de um achado — a R-19 v5, a R-20 v5,
  a R-21 v5, o parêntese da I-1;
- **uma busca de frase antiga que não cobria o repositório** — a I-1 v3, em `.sh`, `.example` e numa
  frase quebrada em duas linhas.

E duas coisas pequenas que se repetiram: a I-1 v1 abriu um arquivo e aplicou uma ADR sem procurar no
razão os gatilhos que isso dispara; e um número que resume uma lista — *"Treze"*, *"15"* — foi escrito
sem conferir a lista.

**O que esta rodada escreve:**

- **no `escrever-rodada.md`:** a regra 13 ganha o código de saída do `grep`; a regra 15 passa a
  buscar no repositório inteiro, por fragmentos, contando as frases da própria rodada; e três regras
  novas — **19**, a fonte entre aspas; **20**, os gatilhos que a rodada pode disparar; **21**, o
  número que resume uma lista;
- **no `revisor-de-pacote`:** os itens 6 e 19 ampliados, e os itens 23 a 25, um por regra nova. O
  script confere que **toda regra tem item no revisor**, ou para;
- **no `aplicar-rodada.md`:** o conserto no lugar, que a R-20, a R-21, a T-1 e a I-1 já fizeram por
  `maos-*.js`, vira passo escrito — e o limite dele: achado que muda decisão, código ou previsão de
  teste pede versão nova;
- **o teste de uma linha do `README.md` das decisões**, e a emenda da ADR-072. A §1 dela dá como teste
  *"alguém que não seja nós pode fazer isso acontecer?"*, e como exemplo que vale *"o `order` ganhar
  código"*, que só nós fazemos. Onze linhas do razão usam a forma *"a primeira rodada que…"*, e o
  Rafael a manteve (`docs/rodadas/R-19/RELATORIO.md`, *"Fora do que esta rodada faz"*). **Cede o
  teste:** ele passa a perguntar *"isto acontece mesmo que ninguém se lembre desta dívida?"*;
- **a consequência do teste novo, pela regra 15:** a ADR-075:119 a :122 diz que as três perguntas dela
  não são gatilho pelo teste antigo, e elas *"se respondem na rodada que escrever o 7a"* — o que passa
  no teste novo. **A ADR-075 ganha emenda, com gatilho, e o razão a linha 143.**

**Fora desta rodada:** a guarda do Bash. Ela poderia recusar o pipe depois de um `grep` cujo `$?` se
lê, e a regra 13 passa a dizer isso por escrito; a guarda é outra rodada.

⚠ **Rodada de texto, sem código.** Um commit.

---

## §0 · Antes de tudo

```bash
git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A s11/
ls s11/APLICAR-*.md
echo "== controles (têm de dar 1, 0, 0 e 1):"
grep -c "^| 142 " docs/dividas.md
grep -c "^| 143 " docs/dividas.md
grep -c "^19\. " .claude/skills/metodo-delivery-platform/escrever-rodada.md
ls docs/rodadas/I-1/ | grep -c "maos-i1.js"
node scripts/razao.mjs
```

- O `main` em **`ee37279`** (a I-1). Os controles **`1`**, **`0`**, **`0`** e **`1`**. **Se não, pare.**
- O `ls s11/APLICAR-*.md` mostra **só** `s11/APLICAR-s11-v3-a-fonte-entre-aspas-e-a-busca-inteira.md`.
- O razão em **118 · 28 · 142**.
- **O commit de partida** é o primeiro do `git log`: a §3 o passa ao script.

---

## §1 · As premissas

**Medidas num clone de `ee37279`.** O script rodou nesse clone: as trocas casaram uma vez cada, a
conferência *"toda regra tem item no revisor"* passou com 21 regras, e o razão andou como a §4 prevê.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | O `escrever-rodada.md` tem as regras 1 a 18, e o `revisor-de-pacote` os itens 1 a 22, cada um com *"(regra N)"* ou *"(a forma)"* | os dois arquivos |
| P2 | As frases das regras novas contam o que os relatórios contam: a R-19 v5 e a ADR-068, emenda de 22/11; a R-20 v5 e o `conversa.md`:176; a R-21 v5, a ADR-025:32, :33 e :42, e o `conversa.md`:272; a I-1, o parêntese do `catalog`, os achados 1 e 2 da v3, a regra 15 com três linhas e não duas, e A1 a A3; a T-1, o passo `lista` | as linhas da §2 |
| P3 | A R-20, a R-21, a T-1 e a I-1 têm um `maos-*.js` em `docs/rodadas/` | o `ls` da §2 |
| P4 | A ADR-072 §1 tem o teste antigo e o exemplo do `order` na mesma seção; o `README.md` das decisões tem o mesmo teste | ADR-072:47 a :53; `README.md`:154 e :155 — o `RELATORIO.md` da R-19 os cita em :152 e :153, onde estavam |
| P5 | As linhas 33, 118, 120, 129, 133, 135 e 138 a 142 do razão usam a forma *"a primeira rodada que…"*; a 94 e a 95 são instruções de permanência; a 96 é *"o dia em que existir comando"* | o `grep` da §2 |
| P6 | Três ADRs citam o teste antigo: a 071:233 (o que a R-4 fez), a 083:61 e :62 (a ordem de construção), a 075:119 a :122 (as três perguntas) | a busca da regra 15, na §2 |
| P7 | O 7a vem logo depois do marco 3 | ADR-075, emenda de 17/11/2026 |
| P8 | O `conversation-service` tem um arquivo Java | o `find` da §2 |
| P9 | A forma da regra 15 nova acha, no `9e86b22`, quatro das cinco frases que a I-1 v3 deixou de achar; a quinta — a tabela do `como-subir-local.md`:288 — começa com `|`, e se procura pela linha de cima, a :283 | o `git grep` da §2 |
| P10 | Contado sem âncora, o `merchant` tem 15 `@ExceptionHandler`; com âncora, 14 | os dois `grep -c` da §2 |
| P11 | As frases que a v2 trata estão onde ela diz: o `README.md` das decisões :138 e :141; a ADR-072 :43, :49, :50, :76, :77, :115, :125 a :127 e :148; a ADR-071 :225 e :233; a ADR-011:358; o `metodo-das-rodadas.md`:77; o `revisor-de-diff.md` :54 a :56; o relatório da T-1, *"12"* em :45; os dois `SecurityConfig`; e a ADR-084 tem uma emenda por rodada de método, da S-3 à S-10 | a §2 |

---

## §2 · As medições

```bash
cd docs/rodadas
sed -n 12p R-19/RELATORIO.md | cut -c1-260; sed -n 107,109p R-19/RELATORIO.md
sed -n 13p R-20/RELATORIO.md | cut -c1-220
sed -n 62,64p R-21/RELATORIO.md; sed -n 79,80p R-21/RELATORIO.md
sed -n 15,18p I-1/RELATORIO.md; sed -n 50,51p I-1/RELATORIO.md | cut -c1-220; sed -n 172,173p I-1/RELATORIO.md; sed -n 215,220p I-1/RELATORIO.md
sed -n 113,114p T-1/RELATORIO.md
ls R-20 R-21 T-1 I-1 | grep "maos-"
cd ../..
sed -n 47,53p docs/architecture/decisions/ADR-072-*.md; sed -n 154,155p docs/architecture/decisions/README.md
grep -n "^| \(33\|118\|120\|129\|133\|135\|13[89]\|14[0-2]\|9[4-6]\) |" docs/dividas.md | cut -c1-160
grep -rIn -i "não seja nós" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=s11 --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json | cut -c1-120
sed -n 117,122p docs/architecture/decisions/ADR-075-*.md; grep -n "7a vem logo depois" docs/architecture/decisions/ADR-075-*.md
find backend/services/conversation-service/src/main -name "*.java"
echo "== a regra 15 nova, no repositório como a I-1 o encontrou:"
git grep -n -e "flag da ADR-050" -e "existe no merchant" -e "do merchant e do catalog" -e "400 por JSON" 9e86b22 -- . ':!docs/rodadas' | cut -c1-120
echo "== a regra 21: sem âncora e com âncora"
grep -c "@ExceptionHandler" backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant/api/error/TratadorDeErros.java
grep -c "^\s*@ExceptionHandler(" backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant/api/error/TratadorDeErros.java
echo "== a regra 13: o código de saída de um pipe"
false | cat; echo "pipe=$?"
echo "== a regra 20: o razão, pelos nomes que a I-1 v1 abriu e aplicou, no 9e86b22"
git show 9e86b22:docs/dividas.md | grep -n "SecurityConfig\|ADR-053" | cut -c1-70
echo "== a P11"
sed -n 138p docs/architecture/decisions/README.md; sed -n 141p docs/architecture/decisions/README.md
sed -n 43p docs/architecture/decisions/ADR-072-*.md; sed -n 115p docs/architecture/decisions/ADR-072-*.md; sed -n 148p docs/architecture/decisions/ADR-072-*.md
sed -n 225p docs/architecture/decisions/ADR-071-*.md; sed -n 358p docs/architecture/decisions/ADR-011-*.md; sed -n 77p docs/operacao/metodo-das-rodadas.md
sed -n 54,56p .claude/agents/revisor-de-diff.md; sed -n 45p docs/rodadas/T-1/RELATORIO.md
grep -n "^## Emenda" docs/architecture/decisions/ADR-084-*.md
grep -n "rota pública nenhuma\|única exceção\|{@code identity}, na M3" backend/services/*/src/main/java/com/deliveryplatform/*/config/SecurityConfig.java | cut -c1-140
echo "== e a rota pública do merchant"
grep -n 'convites/\*' backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant/config/SecurityConfig.java
```

- Cada linha diz o que a P2 diz. ⚠ **Se alguma disser outra coisa, pare: a frase da regra nova é
  falsa.**
- Os quatro `maos-`.
- O teste antigo nas duas fontes da P4, e as catorze linhas da P5.
- A busca do *"não seja nós"* acha **cinco linhas**: a ADR-072:53, a ADR-083:62, a ADR-071:233, a
  ADR-075:120, e o `README.md`:154.
- O `find`: **um** arquivo.
- O `git grep`: **cinco linhas** — o `.env.example`:35, o `SecurityConfig` do `identity`:117 e o do
  `merchant`:37 (a frase quebrada, pelo fragmento *"400 por JSON"*), o `como-subir-local.md`:283 e o
  `subir-local.sh`:162.
- **15** e **14**. `pipe=0`.
- As linhas **1, 10, 24, 29 e 48** do razão, e a dívida sem gatilho da :291. A 24 e a 29 são as que a
  I-1 v1 deixou de tratar; a 10 já está paga; a 1 (o decoder) e a 48 (a rota `/internal/` sem
  portador) casam pelo nome, e a I-1 não as toca; a :291 é a que a I-1 pagou.
- A P11, linha por linha. As emendas da ADR-084: **oito**, da S-3 à S-10. Nos `SecurityConfig`: o
  *"rota pública nenhuma"* no `catalog` e no `merchant`, o *"única exceção"* nos dois, e o parêntese no
  `catalog`. E o `GET /api/v1/convites/*` liberado no `merchant`.

---

## §3 · O que se escreve — pelo script

```bash
node s11/aplica-s11.js "$(date +%d/%m/%Y)" "$(git rev-parse --short HEAD)"
git diff --stat
node scripts/razao.mjs
```

**Leia o script antes de rodar.** Ele imprime **`regras: 21, de 1 a 21; todas com item no
revisor`**, ou para sem escrever nada.

| Arquivo | O que muda |
|---|---|
| `escrever-rodada.md` | a regra 13 ganha o `$?` do `grep`; a 15 é reescrita — o repositório inteiro, por fragmentos, contando a própria rodada, com o comando; as regras **19**, **20** e **21** entram depois da 18 |
| `revisor-de-pacote.md` | o item 6 confere o `$?`; o 19 confere a busca do próprio pacote e procura em `.sh`, `.example`, `.yml`, javadoc e comentário; os itens **23**, **24** e **25** entram depois do 22 |
| `aplicar-rodada.md` | o passo 5 ganha o conserto no lugar, com o `maos-<rodada>.js` e o limite |
| `README.md` das decisões | o teste de uma linha, *"condição que chega sozinha"* (:138) e *"só chega se nós a decidirmos"* (:141); as linhas da 072, da 075 e da 084 no índice |
| ADR-072 | o status, e a emenda: a decisão do Rafael; o teste pergunta se a condição chega sozinha; as onze linhas da forma passam, a 94 a 96 não mudam de lado; a tabela das frases que ficam, com o motivo de cada uma |
| ADR-075 | o status, e a emenda: as três perguntas ganham gatilho — *"a primeira rodada que desenhar o 7a"* |
| ADR-084 | o status, e a emenda da S-11 |
| `revisor-de-diff.md` | o item 12 busca no repositório inteiro, por fragmentos |
| `SecurityConfig` do `catalog` | o parêntese diz *"sem token … com token, não foi medido"*; a documentação aberta entra nas exceções |
| `SecurityConfig` do `merchant` | a leitura do convite é a rota pública dele; a documentação aberta entra nas exceções |
| `docs/dividas.md` | a **linha 143**, das três perguntas da ADR-075, depois da 142; a linha 3 e a frase da conta citam a S-11; o recorte, as vindas, as que contam e as numeradas sobem **1** |

⚠ **As regras novas não citam nota nem defeito de fora do repositório** (regra 9): cada uma aponta o
`RELATORIO.md` da rodada de onde nasceu.

---

## §4 · O razão — previsão

| | antes | depois | por quê |
|---|---|---|---|
| o recorte estreito devolve | 118 | **119** | o *"Gatilho escrito:"* da emenda da ADR-075 |
| linhas vindas do recorte | 62 | **63** | a linha 143 |
| segundos gatilhos dentro de uma seção | +48 | **+48** | |
| linhas que contam | 139 | **140** | |
| linhas numeradas | 142 | **143** | |
| a segunda passada | 28 | **28** | |

⚠ **Em diferença: +1, +1, 0, +1, +1, 0. Se qualquer uma sair outra, pare.**

**A regra 15** — a busca nova, na forma da regra 15 nova:

```bash
grep -rIn -i "não seja nós\|teste de uma linha\|o mundo cumpre\|nós decidirmos\|decisão nossa\|nós decidimos" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=s11 --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json | cut -c1-120
grep -rIn "única exceção — probe\|{@code identity}, na M3" backend; echo "codigo=$?"
```

O primeiro acha **trinta linhas**, medido no clone, e nenhuma afirma o teste antigo como valendo:

- as do corpo das ADRs 072, 071, 011, 083 e 075, e o `metodo-das-rodadas.md`:77 — cada uma está na
  tabela da emenda da ADR-072, ou é a ADR-075:119 e :120, que a emenda dela responde;
- as da emenda nova da ADR-072, que as citam, e o status dela;
- a da emenda nova da ADR-075 (:138), que cita a ADR-075:119;
- a linha 96 do razão, que a emenda da ADR-072 explica;
- o `README.md` das decisões: o teste novo, a frase que diz o que ele perguntava até a S-11, e a
  linha da 072 no índice.

O segundo, `codigo=1`: as duas frases dos `SecurityConfig` saíram.

⚠ **Nenhum texto novo usa as formas da segunda passada.**

---

## §5 · O relatório e o commit

**O relatório:** o §0, com o commit de partida; as saídas da §2; a linha que o script imprime; o razão
antes e depois; a regra 15.

**O passo 12:** a pasta `docs/rodadas/S-11/`, com o pacote, o script e o `RELATORIO.md`, e as duas
conferências de caminho de máquina e de token.

**Um commit:**

```
docs(método): a fonte entre aspas, a busca no repositório inteiro, os gatilhos que a rodada dispara, e o teste de uma linha que pergunta se a condição chega sozinha — e três frases falsas dos SecurityConfig
```

**Antes do commit, o `revisor-de-diff`** (`aplicar-rodada.md`, passo 11): a rodada muda dois
arquivos Java, só em javadoc.

Confira com `git diff --cached --name-only` — **onze linhas fora de `docs/rodadas/S-11/`**: o
`escrever-rodada.md`, o `aplicar-rodada.md`, o `revisor-de-pacote.md`, o `revisor-de-diff.md`, o
`README.md` das decisões, as ADRs 072, 075 e 084, o `docs/dividas.md`, e os dois `SecurityConfig`.
**Depois do push, a pipeline:** o `catalog-service`, o `merchant-service` e o `security` verdes. E `git push`. A pasta `s11/` vai para
`_to_delete/s11-aplicada`.
