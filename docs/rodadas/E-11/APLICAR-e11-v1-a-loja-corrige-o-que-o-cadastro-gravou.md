# E-11 v1 — a loja corrige o que o cadastro gravou (o back)

⚠ **Rodada de código, no `merchant`.** A `metodo-delivery-platform` e a `novo-caso-de-uso` valem juntas: o
`revisor-de-pacote` antes do primeiro comando, o `revisor-de-diff` antes do commit de código.

⚠ **Vem depois da R-22.** Ela escreve a ADR-090, o critério 1.2i e as linhas 144 a 152 do razão, e esta rodada
troca as três coisas. Se a R-22 não estiver no `main`, pare.

**A pasta `e11/`** tem este arquivo, o `aplica-e11.mjs`, o `codigo.json` com as trocas literais, os arquivos novos em
`novos/`, no caminho em que entram, e a ADR-092 em `textos/`.

**O que a rodada faz:** o lojista passa a corrigir, por rota, o que o cadastro gravou. Cinco sub-recursos novos de
`/api/v1/merchants/{estabelecimentoId}/settings`, com `GET` e `PUT`:

| Sub-recurso | O que troca | A regra própria |
|---|---|---|
| `dados-da-loja` | nome, telefone, endereço e bairro | — |
| `documento` | o CPF ou CNPJ | só administrador; o que saiu fica no histórico, com quem e quando |
| `fuso-horario` | o fuso | só com a loja fora do horário de funcionamento; dentro dele, 409 |
| `modalidades` | tipo de operação e formas de pagar por modalidade | o mínimo acompanha; sem retirada, o desconto dela zera |
| `troco` | o fundo máximo, e se aceita pedido sem troco | — |

**E conserta duas coisas que a edição alcança:**

- **a corrida.** A gravação é da loja inteira, e nenhuma escrita esperava a outra. Com as modalidades editáveis, uma aba
  que tira a retirada e outra que tira a entrega deixariam a loja sem modalidade, e ela não se lê mais. As nove
  alterações da loja — quatro que existiam e cinco novas — passam a travar a linha antes de ler;
- **o 500 do nome longo.** Um nome com mais de 120 caracteres passava do DTO do cadastro e caía no banco.

**As decisões do Rafael que ela registra, de 27/12/2026:** o documento se corrige, com histórico, e só pelo
administrador; o fuso só muda com a loja fechada; a N-2 fica pausada até a loja e o cardápio terem edição, para andar as
telas uma vez só.

**O que ela não faz:** nenhuma tela — a W-L vem a seguir, sobre estes tipos —, nenhum evento, nada no `catalog`, e nenhum
contêiner da pilha.

**O critério:** a **1.2i**, na metade do servidor. Quem a prova é o `CadastroDaLojaIT`, casos 1, 8 e 10; o documento é o 3
ao 5, e o fuso, o 6 e o 7.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -2; git status --short
date +%d/%m/%Y
ls -A e11/ e11/textos/
ls e11/APLICAR-*.md
echo "== controles (têm de dar 1, 1, 0 e 9):"
grep -c "^| 152 " docs/dividas.md
ls docs/architecture/decisions | grep -c "^ADR-091-"
ls docs/architecture/decisions | grep -c "^ADR-092-"
ls backend/services/merchant-service/src/main/resources/db/migration | wc -l
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` no commit da **R-22**, igual ao `origin/main`. **Anote o hash curto**: é o `<commit-de-partida>` da §8.
- O `git status` mostra só `e11/` e `n2/` fora do git.
- Só o `APLICAR-e11-v1-…` na pasta.
- A saída do `razao.mjs` é o **antes** da §8: numeradas **152**, sem falta e sem repetida.
- Nenhum workflow vermelho.

## §1 · As premissas

Medidas em 27/12/2026 num clone de `6d63e3c` com a R-22 aplicada por cima. **O clone não alcança o Gradle:** o que
se mediu nele, e como, está dito em cada linha. Vermelho, verde, contrato e mutações de integração só se medem aqui.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas do `codigo.json` casam uma vez cada, e o resultado é o código revisado | medida: os três passos do script rodados numa cópia, e a árvore comparada arquivo a arquivo |
| P2 | O código novo compila | medida em parte: `javac` 21 sobre as classes da rodada e tudo o que elas usam do projeto, com dublês das anotações do Spring, do JPA e do Swagger — zero erros. As bibliotecas de verdade, não |
| P3 | As unidades passam | medida em parte: `CorrecaoDoCadastroTest`, `CorrecaoDoCadastroServiceTest`, `ValoresDaOperacaoServiceTest` e `DefinirHorarioServiceTest` rodadas com dublês do JUnit, do AssertJ e do Mockito — 28 verdes. O `DefinirAreasDeEntregaServiceTest` não rodou |
| P4 | A `V10` roda depois das nove | medida: as dez, em ordem, num PostgreSQL 16 vazio; o `CHECK` recusou um documento de três dígitos. O serviço usa o 17 |
| P5 | O `merchant` tem quatro `@PutMapping`, e nenhuma altera o que o cadastro gravou | medida: `ConfiguracaoDaLojaController`; a §2 reconfere |
| P6 | Nenhuma das quatro escritas trava a loja | medida: as quatro chamam `buscarPorId`; o `travarEstabelecimento` é da equipe, e o outro `for update` é o do outbox |
| P7 | `CONFIGURAR_LOJA` continua a permissão, e o papel nunca autorizou nada sozinho | ADR-011, emenda de 17/10/2026; ADR-073, a alternativa recusada. A ADR-092 explica a exceção |
| P8 | O springdoc nomeia o esquema pelo nome simples da classe, e `PoliticaDeTrocoRequest` já é o do cadastro | `contracts/openapi/merchant-service.json`: o esquema existe. Por isso o DTO novo é `PoliticaDeTrocoDaLojaRequest` |
| P9 | O texto maior que a coluna dá 500 na criação da loja | **não medida**: lida no código — nenhum `@Size` no DTO, nenhum tratador para a exceção do banco. O vermelho da §3 a mede |
| P10 | O gateway roteia `/settings/**` para o `merchant` | javadoc do `ConfiguracaoDaLojaController`, e as quatro rotas que já passam por ele |

## §2 · As medições

```bash
M=backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant
grep -rn "@PutMapping(path" $M/api/controller
grep -rn "estabelecimentos.buscarPorId(" $M/application/usecase --include=Definir*.java
grep -rn "for update" $M --include=*.java | cut -c1-170
grep -c "^\s*@ExceptionHandler(" $M/api/error/TratadorDeErros.java
grep -rn "@Size" $M/api/dto/CriarEstabelecimentoRequest.java; echo "size=$?"
echo "== controle (tem de achar):"; grep -rln "@Size" $M/api/dto
grep -n "PoliticaDeTrocoRequest" contracts/openapi/merchant-service.json
grep -rn "settings" backend/infra/gateway/src/main --include=*.yml --include=*.java | cut -c1-170
grep -n "SecurityConfig\|TratadorDeErros\|ADR-080\|ADR-029\|ADR-025" docs/dividas.md | cut -c1-120
```

- **Quatro** `@PutMapping`: `horario`, `pedido-minimo`, `desconto-retirada` e `areas-entrega`.
- **Quatro** `buscarPorId`, um por `Definir…Service`. O `for update`, três linhas: o da equipe, o do outbox, e uma menção no
  javadoc da `Equipe`.
- **14** tratadores. `size=1`, e o controle acha arquivo.
- O `PoliticaDeTrocoRequest`, duas linhas. O gateway, a rota de `/settings`.
- **O que as linhas do razão pedem:** nenhuma das que citam a ADR-080, a 029 ou a 025 dispara. A **113** continua em *"Não"* —
  uma loja só de entrega ainda grava desconto pela rota dele. **A 148 dispara**, porque esta é a primeira rodada de
  código depois da R-22, e a §8 a move.

## §3 · Os testes primeiro — o vermelho

```bash
node e11/aplica-e11.mjs testes
git status --short
cd backend
./gradlew.bat :services:merchant-service:test --tests "*CadastroDaLojaIT" --tests "*CriarEstabelecimentoIT" --tests "*ContratoDeErrosIT"
cd ..
```

O script diz `ok, testes: 1 arquivos novos, 4 trocas em 2 arquivos`. **A previsão:**

- **`CadastroDaLojaIT`: os doze casos vermelhos**, porque nenhuma das rotas existe. O código que aparece deve ser **404** no lugar do
  esperado; se for outro, anote e siga;
- **`CriarEstabelecimentoIT`: um vermelho**, o `texto_maior_que_a_coluna_e_400_e_nao_500`, com **500** no lugar do 400. É a
  P9. **Se ele nascer verde, pare:** a premissa é falsa, e o texto da ADR-092 que a afirma sai;
- **`ContratoDeErrosIT`: 31 provocações vermelhas**, as da correção do cadastro. As outras cinquenta e os dois casos fixos, verdes.

## §4 · O código — o verde

```bash
node e11/aplica-e11.mjs codigo
git add -N backend/
git status --short
cd backend
./gradlew.bat :services:merchant-service:test --tests "*CorrecaoDoCadastro*" --tests "*ValoresDaOperacao*" --tests "*DefinirHorario*" --tests "*AreasDeEntrega*" --tests "*CriarEstabelecimento*" --tests "*HexagonalArchitectureTest"
./gradlew.bat :services:merchant-service:test --tests "*CadastroDaLojaIT" --tests "*AlteracaoConcorrenteIT" --tests "*PedidoMinimoEDescontoIT"
cd ..
```

O script confere duas coisas antes de gravar, e as imprime: `tratadores: 15 anotados, 15 na lista; alterações da loja com o
cadeado: 9`. Depois, `ok, codigo: 33 arquivos novos, 40 trocas em 19 arquivos`.

**A previsão: tudo verde.** O `CorrecaoDoCadastroTest` tem 12 casos, o `CorrecaoDoCadastroServiceTest`, 6, o `CadastroDaLojaIT`,
12, e o `AlteracaoConcorrenteIT`, 2. O primeiro caso deste último leva uns dois segundos a mais: é a espera de propósito,
descrita no javadoc.

**O que ler no diff, porque é onde a regra mora:** `Estabelecimento.comFusoHorario`, `Operacao.comModalidades`,
`CorrigirDocumentoService` e `EstabelecimentoRepositorioJpa.buscarParaAlterar`.

## §5 · O contrato

```bash
cd backend
./gradlew.bat :services:merchant-service:test --tests "*ContratoOpenApiIT" -Dopenapi.atualizar=true
cd ..
git diff --stat contracts/
node -e "const d=require('./contracts/openapi/merchant-service.json');for(const[p,o]of Object.entries(d.paths))if(p.includes('/settings/'))for(const[m,x]of Object.entries(o))console.log(m,p.split('/settings/')[1],Object.entries(x.responses).map(([c,r])=>c+(r.content?'+corpo':'')).join(' '))"
cd backend
./gradlew.bat :services:merchant-service:test --tests "*ContratoDeErrosIT" --tests "*ContratoOpenApiIT"
cd ..
```

- Muda **só** o `merchant-service.json`, e **o diff só acrescenta**: dez operações, os esquemas delas, e o `maxLength` de três campos do
  `IdentificacaoRequest`.
- O `node` lista dezoito operações. As dez novas: cada `get` com `200+corpo 400 401 403`, cada `put` igual, e o `put fuso-horario` com o
  `409` a mais. Nenhum `+corpo` num erro.
- As duas classes verdes, com 81 provocações.

⚠ **Se um esquema que já existia mudar de forma, além dos três `maxLength`, pare e cole:** é colisão de nome (P8).

## §6 · O front: os tipos, e os seis passos do `frontend.yml`

```bash
cd frontend
npm run tipos
git add src/api/generated
npm run format && npm run lint && npm run tipos:conferir && npm run typecheck && npm test -- --maxWorkers=2 && npm run build
cd ..
git diff --cached --stat frontend/
```

Só o `merchant.ts` gerado muda, e nenhuma tela o usa. Os seis passos passam.

## §7 · As cinco mutações, e a suíte inteira

Cada uma com o arquivo copiado para `_to_delete/` antes, e restaurado da cópia depois, com `diff` vazio. **A previsão vai no relatório antes de
rodar.** O comando é o mesmo para as cinco:

```bash
cd backend
./gradlew.bat :services:merchant-service:test --tests "*CorrecaoDoCadastro*" --tests "*CadastroDaLojaIT" --tests "*AlteracaoConcorrenteIT" --tests "*ContratoDeErrosIT"
cd ..
```

| # | Onde | A troca | O que cai, e só isso |
|---|---|---|---|
| M1 | `EstabelecimentoRepositorioJpa.buscarParaAlterar` | o corpo vira `return buscarPorId(id);` | `AlteracaoConcorrenteIT`, o primeiro caso: a loja fica sem modalidade, e a leitura dela lança a M12 |
| M2 | `CorrigirDocumentoService.exigirAdministrador` | sai a linha do `ehAdministradorAtivo` | na unidade, `o_documento_e_do_administrador`; no `CadastroDaLojaIT`, o 5; no `ContratoDeErrosIT`, os dois 403 do documento |
| M3 | `Estabelecimento.comFusoHorario` | `disponibilidade.inicioDaFaixaEm(…).isPresent()` vira `estaAberta(agora)` | na unidade, `fuso_com_a_loja_pausada`; no `CadastroDaLojaIT`, o 7, na volta da loja pausada |
| M4 | `CorrigirDocumentoService.corrigir` | sai a chamada `trocas.registrar(…)` inteira | na unidade, `troca_o_documento_com_historico`; no `CadastroDaLojaIT`, o 3 |
| M5 | `Operacao.comModalidades` | o desconto vira sempre `descontoDeRetirada` | na unidade, `tira_a_retirada` e `devolve_a_retirada`; no `CadastroDaLojaIT`, o 8 |

As unidades da M2 à M5 já caíram assim no clone, com os dublês da P3. **A M1 é a que importa:** se ela sobreviver, o teste não prova o cadeado.
Pare e cole.

Depois da última restauração, a suíte inteira do `merchant`:

```bash
cd backend
./gradlew.bat :services:merchant-service:test
cd ..
git status --short
```

## §8 · Os documentos e o razão

```bash
node e11/aplica-e11.mjs docs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat -- docs/
grep -rIn "nenhuma rota muda\|só no cadastro\|não têm rota de escrita\|três sub-recursos\|não tem nada (ADR-090)" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=e11 --exclude-dir=n2 --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json | cut -c1-200
```

O script diz `ok, docs: 11 arquivos, 36 trocas; recorte 124 → 125; vindas 67 → 68; contam 149 → 151; numeradas 152 → 154`.

| Arquivo | O que muda |
|---|---|
| `ADR-092-…` | **nova** |
| ADRs 011, 025, 029 e 080, e o índice | uma emenda cada: o papel que estreita; o fuso depois do cadastro; o histórico que o operador lê; as modalidades que ganham rota |
| `estabelecimento.md` | o papel no documento, em §2; os cinco irmãos e a fila, em §4 |
| `recuperacao-de-acesso.md` | §2: ler o histórico do documento antes de aceitar a prova |
| `como-subir-local.md` | o comando de ressemear apaga também a tabela nova, que aponta para a loja |
| `marco-1.md` | a 1.2i com rota e teste, sem tela; as 1.2a a 1.2d deixam de dizer *"só no cadastro"*; o estado |
| `dividas.md` | as linhas **153** e **154**, da ADR-092; a **148** passa a *"Disparou e não produziu nada"* |

- **O razão, depois:** o recorte sobe **um**, a segunda passada fica em **28**, e as numeradas vão a **154**, sem falta e sem repetida.
- **A busca da regra 15 dá cinco linhas, e as cinco ficam.** Três no corpo da ADR-080 (:55, :71 e :95), que a emenda desta rodada
  corrige sem reescrever; e duas que a rodada escreve, a da própria emenda (:112) e a da ADR-092 (:76), que citam a frase para dizer que ela mudou.

## §9 · A N-2 fica pausada

No fim do `n2/RELATORIO.md`, que está fora do git, acrescente:

```markdown
## Pausa de 27/12/2026

Decisão do Rafael: a N-2 para aqui, e volta depois de a loja e o cardápio terem edição, com a folha refeita para os critérios
novos. O que foi andado e anotado acima continua valendo como registro. As telas se andam uma vez só.
```

**Não commite a `n2/`.**

## §10 · O relatório e os commits

**O relatório**, que vira o `docs/rodadas/E-11/RELATORIO.md`: o §0; as saídas da §2; o vermelho da §3, com o código que apareceu em cada classe; o verde; a
lista das dezoito operações; os seis passos do front; as mutações, previsto e obtido; os testes do `merchant`, em número, antes e depois; a
resposta do `revisor-de-diff`; o razão, antes e depois; a busca da regra 15.

**Dois commits:**

```
feat(merchant): a loja corrige o que o cadastro gravou — dados, documento com histórico, fuso, modalidades e troco —, e toda alteração dela entra em fila (ADR-092)
```

com `backend/`, `contracts/` e `frontend/src/api/generated/`; e

```
docs: a ADR-092, as emendas das ADRs 011, 025, 029 e 080, o critério 1.2i com rota, e o razão
```

com `docs/`, **e `docs/rodadas/E-11/`**. Depois, `git push`, e a pipeline: `merchant-service`, `frontend` e `contracts` verdes.

**A pilha local não muda nesta rodada.** A W-L diz quando reconstruir o `merchant`, e é aí que a `V10` roda no seu banco.
