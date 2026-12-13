# I-1 v3 — o `identity` declara as recusas, e o que a T-1 deixou

**A v3 é a v2 com os acertos menores que o agente listou ao parar a v1**, conferidos no repositório:

- **a P5 ganha comando:** a busca de `HttpMediaTypeNotSupportedException` e de `problemdetails` no
  `identity`, com controle;
- **o §9 dizia que o `.tsbuild/` não é ignorado.** É: `.gitignore`:68. A frase sai, e o `git add`
  explícito fica, pelo mesmo motivo de sempre: só entra o que a rodada escreveu;
- **o javadoc do `merchant` dizia *"com onze no arquivo"*:** eram onze antes da T-1, e catorze depois. A
  frase passa a dizer os dois. E a P8 registra que o `RELATORIO.md` da T-1 (:45) diz **12**, contado sem
  a âncora — o número é meu;
- **a P9** cita o `RELATORIO.md` da T-1, onde o revisor escreveu por que os `doesNotContain` eram fracos;
- **os marcos:** uma premissa diz que nenhum critério de `docs/marcos/` muda;
- **duas descrições do contrato** ficam completas: o 400 do cadastro cita o código **nunca pedido**, que
  é o caso que o teste provoca; o 400 do código de verificação e o do cadastro citam o JSON que não se lê.

**A v2 era a v1 com as três decisões do Rafael de 13/12/2026**, sobre os três pontos que o revisor de
pacote achou na v1 — os três são meus:

- **A1 — a chave do springdoc vem junto.** A ADR-053 §1 decide a declaração na rota *com*
  `springdoc.override-with-generic-response: false`, *"nos dois serviços, com o motivo no YAML"*
  (ADR-053:58 a :61; ADR-039:155 e :156). A v1 aplicava a ADR-053 ao `identity` sem a chave, com um
  motivo escrito só no pacote. **A v2 põe a chave no `application.yml` do `identity`, com o motivo**, e
  a emenda da ADR-089 o diz;
- **A2 — o comentário do `SecurityConfig` se conserta, e a linha 24 do razão se cumpre.** A v1 deixava
  de pé uma frase que se sabe falsa, o que o `docs/dividas.md`:67 a :69 chama de defeito. Abrir o
  arquivo dispara a linha 24 (ADR-050:42), e **a v2 traz a documentação aberta no `identity`** na
  mesma passada: a propriedade `delivery.docs.abertas`, `false` por padrão, e o par de testes do
  `merchant`. A linha 24 passa de *"Não"* para *"Sim"*;
- **A3 — a linha 29 do razão não dispara, e a emenda da ADR-089 diz por quê.** O gatilho da ADR-053:151
  espera *"O primeiro serviço **sem** rota autenticada, ou com um esquema de erro diferente — o
  `conversation`"*. O `identity` já era um serviço sem rota autenticada quando a ADR-053 foi escrita, e a
  pergunta dele é a mesma dos outros dois. O webhook com assinatura continua esperando.

**A v1 foi parada antes de escrever, e a v2 não chegou a rodar.** Nenhuma das duas se guarda.

**A T-1 foi a primeira de duas rodadas** que o Rafael decidiu em 12/12/2026. Esta é a segunda: o
`identity` passa a declarar no contrato as recusas das rotas dele, e ganha o `ContratoDeErrosIT` que
o `catalog` e o `merchant` já têm (ADR-053). O Rafael aprovou em 13/12/2026 juntar a ela o que a T-1
deixou no relatório.

**O que esta rodada faz:**

- **o contrato do `identity`, testes primeiro:** o `ContratoDeErrosIT` novo, rodado **vermelho**
  antes das declarações. Depois vêm os `@ApiResponses` nas três rotas que recusam — o código de
  verificação, o cadastro e o login. Por último, o contrato é regravado e os tipos do front são
  regerados. O JWKS não recusa nada, e fica como está;
- **a prova que a T-1 tirou sem ver:** o `RotasPublicasIT` diz que o 400 do login prova que *"o
  dispatch de erro não é refiltrado"*. Isso era verdade quando o 400 saía pelo `/error`. Desde a
  ADR-089 ele sai do tratador, dentro da requisição, e não prova mais nada sobre o dispatch. Entra um
  caso que prova: **o 415**, que o Spring ainda manda pelo `/error`;
- **os testes que nada provavam:** os `doesNotContain` da T-1 que olham valores que não foram
  recusados saem. Entra um caso no `CadastroIT` com um valor **recusado** de verdade — um nome além
  do limite —, que também prova a frase sem *"obrigatórios"* num limite. O `AutenticacaoIT` passa a
  conferir o `Content-Type`;
- **os javadocs:**
  - o do `merchant`, *"Dois tratadores"* com onze no arquivo, vira a lista dos catorze, conferida pelo
    script contra as anotações;
  - o javadoc da ADR-080, que estava solto acima do tratador das áreas, volta para o tratador dele;
  - os três `corpoForaDaForma` passam a dizer que o limite também cai ali;
  - o *"pode ser telefone, documento ou senha"* passa a dizer o que cada serviço recebe;
  - o identificador do `merchant` perde o *"produto"*;
- **o `SecurityConfig` do `identity`:** o comentário do dispatch de erro, cujo exemplo — o 400 por JSON
  malformado — a ADR-089 tornou falso, passa ao 415. E, porque abri-lo dispara a linha 24 do razão
  (ADR-050:42), **a documentação aberta vem junto**: a propriedade, o compose e o par de testes;
- **o caso A6 do front** ganha uma linha que diz que o `merchant` não manda mais 400 sem `detail`;
- **os documentos:**
  - a emenda da ADR-089 — cujo item 5 diz que o `identity` não declara —, com a chave e a linha 29;
  - a emenda da ADR-050, e o índice;
  - o comentário do `redocly.yaml`;
  - o `CLAUDE.md` (:430 e :450), o `README.md` e o `docs/como-subir-local.md`, que diziam dois serviços;
  - no razão, a dívida sem gatilho do contrato do `identity` marcada paga, e a linha 24 passada para
    *"Sim"*. **Nenhuma conta do razão muda.**

**Fora desta rodada, e para onde vai:**

- **o `maxLength` do front** nos campos com `@Size` — a rodada do front;
- **as telas que passam a mostrar o `detail` do servidor** (`NovoProduto.tsx`:148, `ProdutoAberto.tsx`:336
  e :426, `disponibilidade.ts`:80) — a passagem humana.

**Dois commits:** o de código, com o contrato e os tipos, e o de documentos.

⚠ **Rodada de código.** ⚠ **A `metodo-delivery-platform` vale** — o revisor de pacote roda antes do
primeiro comando, e o `revisor-de-diff` antes do commit de código.

⚠ **Esta rodada vem DEPOIS da T-1** (`9e86b22`).

---

## §0 · Antes de tudo

```bash
git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A i1/
ls i1/APLICAR-*.md
echo "== controles (têm de dar 1, 1, 0 e 1):"
grep -c "^| 142 " docs/dividas.md
ls docs/architecture/decisions/ | grep -c "^ADR-089-"
ls backend/services/identity-service/src/test/java/com/deliveryplatform/identity/integration/ | grep -c "ContratoDeErros"
grep -c "^| 24 | ADR-050:42 " docs/dividas.md
gh run list --repo rafael-albuquerque07/delivery-platform --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
node scripts/razao.mjs
```

- O `main` em **`9e86b22`** (a T-1). A linha 142 e a ADR-089 existem (**`1`** cada); o `identity` não tem
  `ContratoDeErrosIT` (**`0`**). **Se não, pare.**
- O `ls i1/APLICAR-*.md` mostra **só** `i1/APLICAR-i1-v3-o-identity-declara-as-recusas.md`. A linha 24 do
  razão existe (**`1`**), ainda na seção *"Não"*.
- No `gh`, os treze workflows, nenhum vermelho. O razão em **118 · 28 · 142**.
- **O commit de partida** é o primeiro do `git log`. Depois do commit de código, ele é o `HEAD~1`, e
  é assim que a §10 o passa ao script de documentos.

---

## §1 · As premissas

**Medidas num clone de `9e86b22`.** Os dois scripts rodaram nesse clone, a v2 inteira. O de código
escreveu os testes, as declarações, a segurança e os javadocs: cada arquivo Java passou pelo `javac` sem erro de sintaxe, e a
lista do `merchant` bateu com as anotações. O de documentos escreveu as emendas e o razão, moveu a linha 24, e
as contas ficaram iguais. **O clone não compila o projeto nem roda os testes** — a rede dele não alcança o
Gradle —, então **o vermelho, o verde, o contrato regravado e as mutações só se medem na sua
máquina.**

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | O contrato do `identity` tem quatro operações, cada uma só com o código de sucesso | `contracts/openapi/identity-service.json`; a T-1 mediu igual (P5 dela) |
| P2 | As recusas que as rotas devolvem: o código de verificação, 400 (`TelefoneInvalido`); o cadastro, 400 (`CadastroRecusado`, `TelefoneInvalido`, a forma); o login, 400 (a forma) e 401 (`CredenciaisInvalidas`, também para o telefone que não normaliza). O JWKS não recusa | `CadastroIT`: `telefone_malformado_devolve_400_em_vez_de_202`, `cadastro_sem_ter_pedido_codigo_devolve_400`; `AutenticacaoIT`: `campo_ausente_e_400_e_nao_401`, `senha_errada_e_telefone_inexistente_dao_a_mesma_resposta`, `telefone_impossivel_de_normalizar_tambem_e_401` |
| P3 | Os tratadores do `identity` não têm `@ResponseStatus`, e o `identity` não desliga a resposta genérica do springdoc: os `@ApiResponses` entram no contrato como os do `merchant` — o sucesso com o corpo, o erro com `content = @Content` | `TratadorDeErros` do `identity`; `application.yml` sem `override-with-generic-response`; `ContratoDeErrosIT` do `merchant`, `erro_nao_declara_corpo` |
| P4 | Antes da T-1, o 400 do login saía pelo `/error` — o vermelho da T-1 mostrou o corpo dele, `{"timestamp":…,"status":400,"error":"Bad Request","path":…}`. Depois, sai do tratador. O `RotasPublicasIT` ainda diz que o 400 prova o dispatch | `docs/rodadas/T-1/RELATORIO.md`, §3; `RotasPublicasIT`, o javadoc de `login_liberado_por_permitall_chega_a_validacao_e_nao_a_seguranca` |
| P5 | O `login` não declara `consumes`, nenhum tratador trata `HttpMediaTypeNotSupportedException`, e o `spring.mvc.problemdetails` não está ligado: um corpo `text/plain` sai 415, pelo `/error` | `AutenticacaoController`; a busca da §2, com controle |
| P6 | O front gera o `identity.ts` do contrato, e o `frontend.yml` confere com `npm run tipos:conferir` | `frontend/package.json`:20 e :21; `frontend.yml` |
| P7 | O `redocly.yaml` deixa `operation-4xx-response` como aviso por causa do `identity`. Depois desta rodada, a única operação sem 4xx nos três contratos é o JWKS | `redocly.yaml`:13 a :16; contado no clone |
| P8 | O javadoc de classe do `TratadorDeErros` do `merchant` diz *"Dois tratadores"*, e o arquivo tem **onze** `@ExceptionHandler(` antes da T-1 e **catorze** depois. O javadoc da ADR-080 está solto acima do das áreas | `grep -c "^\s*@ExceptionHandler("`. ⚠ **Sem a âncora, o `grep` conta 15**: o javadoc de classe cita `{@code @ExceptionHandler}`. O `RELATORIO.md` da T-1 (:45) diz **12** antes da T-1 — contado assim, e por mim |
| P9 | Os `doesNotContain` da T-1 no `CriarEstabelecimentoIT` (:186 e :198), no `CategoriaControllerIT` (:128) e no `AutenticacaoIT` (:187 e :195) olham valores que não foram recusados, ou que nenhuma mutação faria voltar | `docs/rodadas/T-1/RELATORIO.md`, o que ficou só no relatório do `revisor-de-diff` |
| P10 | O `SignupRequest` aceita até 120 caracteres no nome; o `CadastroIT` não usa o telefone `11911110008` | `SignupRequest`:30; o script confere |
| P11 | A linha 24 do razão manda acrescentar a documentação aberta a quem abrir o `SecurityConfig` do `identity`; o `merchant` a tem com o `DocsProperties`, um `if` na cadeia, a variável `DELIVERY_DOCS_ABERTAS` no compose e o par `DocumentacaoAbertaIT` / `DocumentacaoFechadaIT` | `docs/dividas.md`, linha 24; ADR-050:42; `merchant/config/SecurityConfig.java`:89 |
| P12 | A ADR-053 §1 desliga a resposta genérica do springdoc nos serviços que declaram na rota, com o motivo no YAML | ADR-053:58 a :61; `application.yml` do `merchant`:99 a :104 |
| P13 | O `identity` já era serviço sem rota autenticada quando a ADR-053 foi escrita | o `CadastroController` nasceu em 14/09/2026 (`a9e287e`); a ADR-053, em 06/10/2026 (`e1a38ba`) |
| P14 | O `README.md`, o `docs/como-subir-local.md` e o `CLAUDE.md`:450 dizem que a documentação existe em dois serviços | `README.md`:156 a :161; `como-subir-local.md`:104; `CLAUDE.md`:450 |
| P15 | Nenhum critério de `docs/marcos/` muda: a rodada não cria rota nem tela, e a documentação aberta é só do computador de quem desenvolve | conferido pelo revisor da v1 |

---

## §2 · As medições

```bash
node -e "const d=require('./contracts/openapi/identity-service.json');for(const[p,o]of Object.entries(d.paths))for(const[m,x]of Object.entries(o))console.log(m,p,Object.keys(x.responses).join(' '))"
grep -rn "override-with-generic-response" backend/services/identity-service/src/main/resources; echo "generica=$?"
grep -c "^\s*@ExceptionHandler(" backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant/api/error/TratadorDeErros.java
grep -n "Dois tratadores\|400 para o pedido mínimo" backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant/api/error/TratadorDeErros.java | cut -c1-100
grep -n "dispatch de erro não é refiltrado" backend/services/identity-service/src/test/java/com/deliveryplatform/identity/integration/RotasPublicasIT.java
grep -rn "doesNotContain" backend/services --include=CategoriaControllerIT.java --include=CriarEstabelecimentoIT.java --include=AutenticacaoIT.java | cut -c1-160
grep -c "11911110008" backend/services/identity-service/src/test/java/com/deliveryplatform/identity/integration/CadastroIT.java
grep -rn "HttpMediaTypeNotSupportedException\|problemdetails" backend/services/identity-service/src; echo "p5=$?"
echo "== controle (tem de achar):"; grep -rln "HttpMessageNotReadableException" backend/services/identity-service/src/main
sed -n 13,16p redocly.yaml
sed -n 58,61p docs/architecture/decisions/ADR-053-*.md; sed -n 151,153p docs/architecture/decisions/ADR-053-*.md
git log --format="%h %ad" --date=short --diff-filter=A -- backend/services/identity-service/src/main/java/com/deliveryplatform/identity/api/controller/CadastroController.java docs/architecture/decisions/ADR-053-*.md
grep -n "DELIVERY_DOCS_ABERTAS" docker-compose.yml backend/services/*/src/main/resources/application.yml
grep -n "dois serviços\|hoje no \`merchant\` e no \`catalog\`" CLAUDE.md docs/como-subir-local.md | cut -c1-120
```

- As quatro operações, **cada uma só com o código de sucesso**. `generica=1`. **14** anotações no
  `merchant`; o *"Dois tratadores"* e o javadoc solto da ADR-080, uma linha cada.
- O *"dispatch de erro não é refiltrado"*, uma linha. Os `doesNotContain`: **sete** linhas. As
  **cinco da T-1**, que saem: a :128 do `catalog`; a :186 e a :198 do `merchant`; e, no `identity`, as
  duas com `TELEFONE` (:187 e :195). E **duas de outro sentido, que ficam**: o `AutenticacaoIT`:112 (o
  token não carrega nome nem hash) e o `CriarEstabelecimentoIT`:165 (a frase do agregado não sai).
- `11911110008`: **`0`**. `p5=1`, e o controle acha o `TratadorDeErros` do `identity`.
- As linhas da P12 e da P13. O `DELIVERY_DOCS_ABERTAS` no compose **duas** vezes (o `merchant` e o
  `catalog`) e nos `application.yml` do `catalog` e do `merchant` — **nenhuma** do `identity`. As frases
  da P14.

---

## §3 · Os testes primeiro — o vermelho

```bash
node i1/aplica-i1-codigo.js testes
git status --short
cd backend
./gradlew.bat :services:identity-service:test --tests "*ContratoDeErrosIT"
./gradlew.bat :services:identity-service:test --tests "*AutenticacaoIT" --tests "*CadastroIT" --tests "*RotasPublicasIT"
./gradlew.bat :services:identity-service:test --tests "*DocumentacaoAbertaIT" --tests "*DocumentacaoFechadaIT"
./gradlew.bat :services:catalog-service:test --tests "*CategoriaControllerIT"
./gradlew.bat :services:merchant-service:test --tests "*CriarEstabelecimentoIT"
cd ..
```

**Leia o script antes de rodar.** No passo `testes`:

| Arquivo | O que muda |
|---|---|
| `identity/.../integration/ContratoDeErrosIT.java` | **novo**: quatro provocações — o código de verificação 400, o cadastro 400, o login 400 e 401 — e as duas direções, mais o *"nenhuma resposta de erro declara o corpo do 200"*. A mesma forma do do `merchant` |
| `AutenticacaoIT` | os dois casos da T-1 passam a ler o corpo como mapa: o `detail` igual, os `campos` iguais, e o `Content-Type` `application/problem+json`. Os `doesNotContain(TELEFONE)` saem |
| `CadastroIT` | **um caso novo**, `o_valor_recusado_nao_volta_no_corpo`: nome com 135 caracteres; `campos` igual a `["nome"]`, o `detail` sem *"obrigatórios"*, e o nome fora do corpo |
| `RotasPublicasIT` | o javadoc do caso do 400 deixa de dizer que ele prova o dispatch; **um caso novo**, `corpo_que_nao_e_json_e_415_e_nao_401` |
| `CategoriaControllerIT` | sai o `doesNotContain("Pizzas do Zé")`, e o *"e nada do que veio"* do `@DisplayName` |
| `CriarEstabelecimentoIT` | saem os dois `doesNotContain` e o comentário de um deles |
| `identity/.../integration/DocumentacaoAbertaIT.java` e `DocumentacaoFechadaIT.java` | **novos**: o par do `merchant`, com o banco e a chave de teste do `identity`. A rota que continua fechada é a do `RotasPublicasIT`, `/api/v1/qualquer-coisa` |

**A previsão:**

- **`ContratoDeErrosIT`: as quatro provocações vermelhas**, todas na segunda asserção — *"o contrato
  não declara …"*. A primeira, a do código que a rota devolve, passa nas quatro: se alguma cair nela,
  pare e cole. Os outros dois casos da classe, **verdes**;
- **`DocumentacaoAbertaIT`: dois vermelhos**, o documento e a página, com **401** — a cadeia ainda não
  abre. O `o_resto_continua_fechado`, verde. **`DocumentacaoFechadaIT`, verde**;
- **as outras cinco classes, verdes inteiras.** O `o_valor_recusado_nao_volta_no_corpo` e o
  `corpo_que_nao_e_json_e_415_e_nao_401` nascem verdes, porque provam o que já existe. Quem prova que
  eles provam são as mutações M3 e M4 da §7.

⚠ **Se o 415 vier 401**, pare e cole: a cadeia está refiltrando o `/error` hoje.

---

## §4 · O contrato — o verde

```bash
node i1/aplica-i1-codigo.js contrato
cd backend
./gradlew.bat :services:identity-service:test --tests "*ContratoOpenApiIT" -Dopenapi.atualizar=true
cd ..
git diff --stat contracts/
node -e "const d=require('./contracts/openapi/identity-service.json');for(const[p,o]of Object.entries(d.paths))for(const[m,x]of Object.entries(o))console.log(m,p,Object.entries(x.responses).map(([c,r])=>c+(r.content?'+corpo':'')).join(' '))"
cd backend
./gradlew.bat :services:identity-service:test --tests "*ContratoDeErrosIT" --tests "*ContratoOpenApiIT"
cd ..
```

No passo `contrato` o script desliga a resposta genérica do springdoc no `application.yml` do
`identity` — `override-with-generic-response: false`, com o motivo do `merchant` (P12) —, e põe
`@ApiResponses` no `AutenticacaoController` e no `CadastroController`, com os três imports do swagger:

| Rota | Sucesso | Recusas, todas com `content = @Content` |
|---|---|---|
| `POST /api/v1/auth/verification-code` | 202 | 400 — a forma, ou o telefone que não normaliza (ADR-042 §5) |
| `POST /api/v1/auth/signup` | 201 | 400 — a forma, o telefone que não normaliza, ou o código que não vale: a mesma recusa para todo motivo (ADR-042 §5) |
| `POST /api/v1/auth/login` | 200 | 400 — a forma; 401 — a mesma recusa para telefone sem conta, telefone que não normaliza e senha errada (ADR-037 §7) |

**A previsão:**

- O contrato regravado muda **só** o `identity-service.json`;
- o `node` mostra `post /api/v1/auth/verification-code 202 400`, `post /api/v1/auth/signup 201+corpo
  400`, `post /api/v1/auth/login 200+corpo 400 401` e `get /.well-known/jwks.json 200+corpo`;
- **o diff só acrescenta**: as descrições novas do sucesso e as recusas. Nenhum `schema` sai, e os
  `components` não mudam;
- as duas classes verdes.

⚠ **Se um `+corpo` sumir de um sucesso, ou aparecer num erro, pare e cole o diff do contrato.**

---

## §4b · O `SecurityConfig` do `identity`, e a documentação aberta

```bash
node i1/aplica-i1-codigo.js seguranca
git diff -- backend/services/identity-service/src/main/java/com/deliveryplatform/identity/config/SecurityConfig.java backend/services/identity-service/src/main/resources/application.yml docker-compose.yml
cd backend
./gradlew.bat :services:identity-service:test --tests "*DocumentacaoAbertaIT" --tests "*DocumentacaoFechadaIT" --tests "*RotasPublicasIT" --tests "*ContratoOpenApiIT"
cd ..
```

No passo `seguranca` o script:

| Arquivo | O que muda |
|---|---|
| `identity/config/DocsProperties.java` | **novo**: o mesmo registro do `merchant`, `delivery.docs.abertas` |
| `SecurityConfig` do `identity` | o `@EnableConfigurationProperties` ganha o `DocsProperties`; a cadeia passa à forma de bloco do `merchant`, **com as mesmas regras na mesma ordem**, e o `if (docs.abertas())` antes do `anyRequest()`; o comentário do dispatch de erro troca o 400 pelo 415 e diz que o 400 da forma sai do tratador |
| `application.yml` do `identity` | `delivery.docs.abertas: ${DELIVERY_DOCS_ABERTAS:false}` |
| `docker-compose.yml` | `DELIVERY_DOCS_ABERTAS: ${DELIVERY_DOCS_ABERTAS:-false}` no `identity-service` |

**A previsão: as quatro classes verdes.** O `DocumentacaoAbertaIT` fica verde inteiro. O
`ContratoOpenApiIT` continua verde: a documentação aberta não muda o documento, só quem o lê.

⚠ **Nenhuma regra da cadeia muda de sentido.** Confira no diff que as sete linhas de antes — o dispatch
de erro, o login, o código de verificação, o cadastro, o JWKS, o health e o `anyRequest` — estão todas
lá, na mesma ordem, com `rotas.` na frente.

---

## §5 · O front: os tipos, e os seis passos do `frontend.yml`

```bash
cd frontend
npm run tipos
git add src/api/generated
npm run format && npm run lint && npm run tipos:conferir && npm run typecheck && npm test -- --maxWorkers=2 && npm run build
cd ..
git diff --cached --stat frontend/
```

- O `identity.ts` ganha as recusas e as descrições novas. Nenhum outro arquivo gerado muda.
- **Os seis passos, na ordem do `frontend.yml`, têm de passar todos.** O `tipos:conferir` regrava os
  tipos e compara com o índice: por isso o `git add src/api/generated` vem antes dele. Se qualquer
  passo falhar, pare e cole. *O caso A6 só muda na §6, num comentário.*

---

## §6 · Os javadocs, e o comentário do A6

```bash
node i1/aplica-i1-codigo.js javadocs
git diff --stat
git diff -- backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant/api/error/TratadorDeErros.java
cd frontend && npx prettier --check src/paginas/CadastroDeLojaPage.test.tsx && cd ..
```

**O script imprime `catalog-service: 13 anotadas, 13 na lista` e `merchant-service: 14 anotadas, 14 na
lista`**, ou para sem escrever nada: ele confere a lista do javadoc de classe contra os
`@ExceptionHandler(` do arquivo, nos dois serviços. Depois desta rodada, contar à mão não é mais o
que decide.

| Arquivo | O que muda |
|---|---|
| `TratadorDeErros` do `merchant` | a lista dos catorze, com uma linha que diz o que a frase dizia; o parágrafo das *"sete exceções"* e das *"quatro rotas que são leituras"* passa ao princípio que ele defendia, sem os números; o javadoc da ADR-080 volta ao `operacaoRecusada`; o `corpoForaDaForma`; o `identificadorInvalido` sem *"produto"* |
| `TratadorDeErros` do `catalog` | o `corpoForaDaForma` cita a quantidade da cotação; o *"pode ser telefone, documento ou senha"* sai — nenhuma rota do `catalog` recebe nenhum dos três |
| `TratadorDeErros` do `identity` | o `corpoForaDaForma` cita o nome e a senha do cadastro; *"pode ser telefone ou senha"* |
| `CadastroDeLojaPage.test.tsx` | uma linha de comentário no A6 |

**Nenhuma linha de código muda nesta seção** — só javadoc e comentário. O `prettier --check` passa.

---

## §7 · As cinco mutações

Cada uma com o arquivo **copiado para fora da árvore antes e restaurado da cópia depois, com `diff`
vazio** (regra 16). **A previsão de cada mutação vai escrita no relatório antes de ela rodar.**

| Mutação | Onde | Rode | Previsão |
|---|---|---|---|
| **M1** — o contrato esquece uma recusa | no `identity-service.json`, apague a resposta `"401"` do login: `node -e "const f='contracts/openapi/identity-service.json',fs=require('fs'),d=JSON.parse(fs.readFileSync(f));delete d.paths['/api/v1/auth/login'].post.responses['401'];fs.writeFileSync(f,JSON.stringify(d,null,2))"` | `ContratoDeErrosIT` | cai **só** a provocação `POST /api/v1/auth/login 401` |
| **M2** — o contrato declara o que ninguém provoca | no mesmo arquivo, acrescente um `"409"` ao cadastro: `node -e "const f='contracts/openapi/identity-service.json',fs=require('fs'),d=JSON.parse(fs.readFileSync(f));d.paths['/api/v1/auth/signup'].post.responses['409']={description:'x'};fs.writeFileSync(f,JSON.stringify(d,null,2))"` | `ContratoDeErrosIT` | cai **só** o `nada_declarado_sem_provocacao` |
| **M3** — o dispatch de erro volta a ser filtrado | no `SecurityConfig` do `identity`, apague a linha `rotas.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll();` | `RotasPublicasIT` | cai **só** o `corpo_que_nao_e_json_e_415_e_nao_401`, com **401**. O `login_liberado_por_permitall_chega_a_validacao_e_nao_a_seguranca` **fica verde** — é a prova de que ele não cobria mais o dispatch |
| **M4** — o valor recusado volta no lugar do nome | no `TratadorDeErros` do `identity`, troque `.map(FieldError::getField)` por `.map(erro -> String.valueOf(erro.getRejectedValue()))` | `AutenticacaoIT` e `CadastroIT` | caem **dois**: o `o_400_da_forma_nomeia_os_campos_sem_o_valor` (`["null"]`) e o `o_valor_recusado_nao_volta_no_corpo` (o nome na lista) |
| **M5** — a propriedade não abre nada | no `SecurityConfig` do `identity`, apague o bloco `if (docs.abertas()) { … }` inteiro, com o comentário | `DocumentacaoAbertaIT` | caem **dois**: o `o_documento_responde_sem_token` e o `a_pagina_responde_sem_token`, com 401. O `o_resto_continua_fechado` fica verde |

- ⚠ **Na M1 e na M2, o `ContratoOpenApiIT` também cairia** — o arquivo divergiu do código. Ele não roda
  na mutação; roda na §8, com o arquivo restaurado.
- ⚠ **Na M3, se o 415 continuar verde, ou se o caso do 400 cair**, cole, restaure e pare: a premissa P4
  ou a P5 é falsa, e o caso novo não prova o que diz.
- Saiu outro caso do que a previsão diz: cole, restaure, e diga — não ajuste a previsão depois.

---

## §8 · As três suítes inteiras

```bash
cd backend
./gradlew.bat :services:identity-service:test
./gradlew.bat :services:merchant-service:test
./gradlew.bat :services:catalog-service:test
cd ..
git status --short
```

**As três verdes.** O `identity` passa de **109** para **122**: as quatro provocações e os dois
casos do `ContratoDeErrosIT`, um caso no `CadastroIT`, um no `RotasPublicasIT`, três no
`DocumentacaoAbertaIT` e dois no `DocumentacaoFechadaIT`. O `merchant`
fica em **519** e o `catalog` em **401** — só perderam asserções. *Se o `identity` contar diferente
porque o Gradle conta os casos dinâmicos de outro jeito, diga o número e os nomes: o que importa é
zero falha.* O `ContratoOpenApiIT` dos três entre os verdes.

---

## §9 · O `revisor-de-diff`, e o commit de código

```bash
git add backend/services contracts/openapi/identity-service.json frontend/src docker-compose.yml
git diff --cached --name-only
git diff --cached > _to_delete/diff-i1.txt
```

Passe o arquivo e este pacote ao **`revisor-de-diff`**. Achado que impede o commit vai ao Rafael; o
resto, ao relatório. **Vinte arquivos:**

- os oito testes, três deles novos: o `ContratoDeErrosIT`, o `DocumentacaoAbertaIT`, o
  `DocumentacaoFechadaIT`, o `AutenticacaoIT`, o `CadastroIT` e o `RotasPublicasIT` do `identity`, o
  `CategoriaControllerIT` e o `CriarEstabelecimentoIT`;
- os dois controllers, o `SecurityConfig`, o `DocsProperties` (novo) e o `application.yml` do `identity`;
- os três `TratadorDeErros`;
- o `docker-compose.yml`;
- o `identity-service.json`, o `identity.ts` e o `CadastroDeLojaPage.test.tsx`.

```
feat(identity): as recusas das três rotas no contrato, com o ContratoDeErrosIT, a documentação aberta por propriedade, e o que a T-1 deixou
```

---

## §10 · Os documentos — pelo script

```bash
node i1/aplica-i1-docs.js "$(date +%d/%m/%Y)" "$(git rev-parse --short HEAD~1)" "$(git rev-parse --short HEAD)"
git status --short
node scripts/razao.mjs
```

**Leia o script antes de rodar.**

| Arquivo | O que muda |
|---|---|
| ADR-089 | o status, e a emenda: o item 5 dizia que o `identity` não declara as recusas; a chave vem junto (A1); a linha 29 não dispara, e por quê (A3) |
| ADR-050 | o status, e a emenda: o `identity` abre a documentação, como o §1 mandava a quem abrisse o `SecurityConfig` |
| `README.md` das decisões | as linhas da 050 e da 089 |
| `redocly.yaml` | o comentário do `operation-4xx-response`: fica como aviso pelo JWKS, e só por ele |
| `CLAUDE.md` | a :430, *"os dois serviços"* passa a *"os três serviços com rota"*; a :450, a documentação *"hoje no `identity`, no `merchant` e no `catalog`"* |
| `README.md` | a linha da página do `identity`, na 8081 |
| `docs/como-subir-local.md` | *"em três serviços"*, com o `identity` (8081) |
| `docs/dividas.md` | a dívida sem gatilho do contrato do `identity`, **marcada paga** — a linha fica (ADR-072 §3); **a linha 24 sai de *"Não"* e entra no fim de *"Sim"***, com o que a pagou; a linha 3 e a frase da conta citam a I-1 |

**O razão — a previsão: nenhuma conta muda.** O recorte em **118**, a segunda passada em **28**, as
numeradas em **142**; as vindas, os segundos, as que contam e as que negam, iguais. ⚠ **Se qualquer
número mudar, pare.**

**A regra 15:**

```bash
grep -rn "não declara as recusas" docs CLAUDE.md redocly.yaml --exclude-dir=rodadas | cut -c1-120
grep -rn "Dois tratadores\|dispatch de erro não é refiltrado\|telefone, documento ou senha\|a loja ou o produto que não é UUID\|400 por JSON malformado" backend --include=*.java | cut -c1-160
grep -n "dois serviços\|hoje no \`merchant\` e no \`catalog\`" CLAUDE.md docs/como-subir-local.md; echo "dois=$?"
grep -n "^| 24 | ADR-050:42 " docs/dividas.md | cut -c1-20; grep -n "^## " docs/dividas.md | head -5
```

- O primeiro acha **três linhas**: a ADR-089:48, no corpo; a emenda nova, que a cita; e a linha do
  razão, agora marcada paga.
- O segundo acha **duas**: a linha do `merchant` que diz o que a frase dizia, e o `identificadorInvalido`
  do `catalog`, onde *"a loja ou o produto"* está certo.
- O terceiro, `dois=1`.
- A linha 24 aparece **uma** vez, **entre** o título *"## Sim — disparou, e a dívida foi paga"* e o
  *"## Não"*.

⚠ **Nenhum texto novo usa as formas da segunda passada.**

---

## §11 · O relatório e o commit de documentos

**O relatório:**

- o §0, com o commit de partida, e as saídas da §2;
- **o vermelho de cada provocação, com a linha que caiu**;
- o diff do contrato e o `node` da §4, e os seis passos do front;
- as duas linhas de contagem da §6;
- cada mutação, com a previsão escrita antes e o que saiu;
- as três suítes, em testes antes e depois;
- a resposta do `revisor-de-diff`;
- o razão antes e depois, e a regra 15.

**O passo 12:** a pasta `docs/rodadas/I-1/`, com o pacote, os dois scripts, os quatro arquivos Java
novos como vieram — o `ContratoDeErrosIT`, o par da documentação e o `DocsProperties` — e o
`RELATORIO.md`, e as duas conferências de caminho de máquina e de token.

**O commit de documentos:**

```
docs: as emendas das ADRs 089 e 050 — o identity declara as recusas e abre a documentação —, e o razão
```

Confira com `git diff --cached --name-only` — **oito linhas fora de `docs/rodadas/I-1/`**: a ADR-089,
a ADR-050, o índice, o `redocly.yaml`, o `CLAUDE.md`, o `README.md`, o `docs/como-subir-local.md` e o
`docs/dividas.md`. E `git push`. A pasta `i1/` vai para
`_to_delete/i1-aplicada`.

**Depois do push, a pipeline:** o `identity-service`, o `merchant-service`, o `catalog-service`, o
`frontend`, o `contracts` e o `security` têm de ficar verdes.
