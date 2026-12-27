# E-12 v1 — o cardápio se corrige, e marcar o que acabou não é alterar (o back)

⚠ **Rodada de código, no `catalog` e no `merchant`, com um pedaço pequeno do front.** A `metodo-delivery-platform` e a
`novo-caso-de-uso` valem juntas: o `revisor-de-pacote` antes do primeiro comando, o `revisor-de-diff` antes do commit de
código.

⚠ **Vem depois da E-11.** Ela escreve a ADR-092, a `V10` e as linhas 153 e 154 do razão. Se ela não estiver no `main`, pare.

**A pasta `e12/`** tem este arquivo, o `aplica-e12.mjs`, o `codigo.json` com as trocas literais, os arquivos novos em
`novos/`, no caminho em que entram, e a ADR-093 em `textos/`.

**O que a rodada faz:**

1. **Quatro `PUT` no `catalog`**, sob `ALTERAR_PRODUTO`: o produto (seção, nome, descrição, preço e modo de controle), o grupo
   (nome e limites), a opção (nome e acréscimo) e o nome da seção. No produto publicado, a correção recobra as regras da
   publicação, e é recusada sem mudar nada;
2. **A permissão `MARCAR_DISPONIBILIDADE`**, no enum do `merchant` e no do `catalog`: marca o que acabou e não alcança o preço.
   Quem tem `ALTERAR_PRODUTO` continua marcando. A migration `V11` a dá a quem já tinha a `ALTERAR_PRODUTO`, para poder
   oferecê-la no convite;
3. **No front, o que o enum novo obriga:** o menu, a caixa do convite e os testes. As telas de corrigir **não** entram aqui.

**Decisões do Rafael que ela registra:** tudo o que se cadastra se corrige, e a permissão separada para marcar (24/12/2026,
ADR-090); o meio a meio com rodada própria, depois do cardápio e antes do pedido (27/12/2026).

**Os critérios, e quem os prova:** 3.1f, `CorrecaoDoCardapioIT` 1 a 3; 3.1g, 4 e 5; 3.1h, 7; 3.2d, 8, e o
`ConvidarParaEquipe.test.tsx` na tela. Os três primeiros ficam sem tela até a rodada do front. O **3.1i**, o meio a meio, nasce no
PRD e na tabela, vazio.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A e12/ e12/textos/
ls e12/APLICAR-*.md
echo "== controles (têm de dar 1, 1, 0 e 10):"
grep -c "^| 154 " docs/dividas.md
ls docs/architecture/decisions | grep -c "^ADR-092-"
ls docs/architecture/decisions | grep -c "^ADR-093-"
ls backend/services/merchant-service/src/main/resources/db/migration | wc -l
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` no último commit da **E-11**, igual ao `origin/main`. **Anote o hash curto**: é o `<commit-de-partida>` da §8.
- O `git status` mostra só `e12/` e `n2/` fora do git. Só o `APLICAR-e12-v1-…` na pasta.
- O `razao.mjs` é o **antes** da §8: numeradas **154**, sem falta e sem repetida. Nenhum workflow vermelho.

## §1 · As premissas

Medidas em 27/12/2026 num clone de `6d63e3c` com a R-22 e a E-11 aplicadas por cima. **O clone não alcança o Gradle; alcança
o npm.** O que se mediu, e como, está em cada linha.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas do `codigo.json` casam uma vez cada, e o resultado é o código revisado | medida: os três passos rodados numa cópia, comparada arquivo a arquivo |
| P2 | O código do `catalog` compila | medida em parte: `javac` 21 sobre os controladores, o tratador e os casos de uso da rodada, com dublês das bibliotecas — zero erros. Os testes de integração, só a sintaxe |
| P3 | As unidades passam | medida em parte: o `CorrecaoDoProdutoTest`, 10 verdes, com dublês do JUnit e do AssertJ |
| P4 | O front passa com o enum novo | medida: `format`, `lint`, `typecheck`, `test` — 217 verdes — e `build`, no clone, com o valor posto à mão no contrato do `merchant` |
| P5 | A `V11` dá a permissão a quem tem a `ALTERAR_PRODUTO`, e a mais ninguém | medida: rodada num PostgreSQL 16, depois da `V1` à `V10`, com um membro de cada. O serviço usa o 17 |
| P6 | O `PermissaoDeLancarIT` migra o esquema dele até o fim, e a `V11` mudaria as asserções dele | lida: `flyway(null)`. Por isso ele passa a parar na `V9`, que é o que ele prova |
| P7 | O `catalog` não corrige nada, e marcar exige `ALTERAR_PRODUTO` | a §2 reconfere |
| P8 | A coluna `permissao` guarda 24 caracteres, e o nome novo tem 22 | `V4__cria_membro.sql` |
| P9 | O texto da permissão é o contrato entre os dois serviços, e o `catalog` tolera valor desconhecido | javadoc do `PermissaoDoCatalogo`; ADR-027. A ordem de subir os dois não importa |

## §2 · As medições

```bash
C=backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog
grep -rn "@PutMapping(path" $C/api/controller
grep -rln "PermissaoDoCatalogo.ALTERAR_PRODUTO" $C
grep -c "^\s*@ExceptionHandler(" $C/api/error/TratadorDeErros.java
grep -n "VARCHAR(24)" backend/services/merchant-service/src/main/resources/db/migration/V4__cria_membro.sql
grep -n "flyway(null)" backend/services/merchant-service/src/test/java/com/deliveryplatform/merchant/integration/PermissaoDeLancarIT.java
grep -rn "Publicar e marcar o que acabou" frontend/src
grep -rn "MARCAR_DISPONIBILIDADE" backend contracts frontend/src; echo "nova=$?"
echo "== controle (tem de achar):"; grep -rln "LANCAR_PEDIDO" backend contracts frontend/src
grep -n "ADR-064\|ADR-077\|ADR-086\|ADR-065" docs/dividas.md | cut -c1-110
```

- **Três** `@PutMapping`: a publicação e as duas de disponibilidade. **Três** casos de uso com `ALTERAR_PRODUTO`: montar, marcar e
  publicar. **13** tratadores. Uma linha para o `VARCHAR(24)`, uma para o `flyway(null)` e uma para o rótulo.
- `nova=1`, e o controle acha.
- **O que as linhas do razão pedem:** a **106** (corrigir grupo e opção) é paga aqui; a **58** (renomear, ativar e desativar seção) perde o
  renomear; a **57**, a **59**, a **63** e a **107** continuam de pé — nenhuma tela mexe na seção, ninguém pediu para separar quem mexe nela, e nada
  se remove.

## §3 · Os testes primeiro — o vermelho

```bash
node e12/aplica-e12.mjs testes
cd backend
./gradlew.bat :services:catalog-service:test --tests "*CorrecaoDoCardapioIT" --tests "*catalog.integration.ContratoDeErrosIT"
cd ..
```

O script diz `ok, testes: 1 arquivos novos, 7 trocas em 3 arquivos`. **A previsão:**

- **`CorrecaoDoCardapioIT`: oito vermelhos e um verde.** O verde é o 9, que prova o que já vale hoje. Nos vermelhos, o código que aparece é
  **405** no `PUT` do produto — o `GET` existe naquele caminho —, **404** no grupo, na opção e na seção, e **403** na marcação do caso 8;
- **`ContratoDeErrosIT`: 16 provocações vermelhas**, as da correção. As outras 51 e os casos fixos, verdes.

## §4 · O código — o verde

```bash
node e12/aplica-e12.mjs codigo
git add -N backend/ frontend/src
cd backend
./gradlew.bat :services:catalog-service:test --tests "*CorrecaoDo*" --tests "*MarcarDisponibilidadeServiceTest" --tests "*MarcacaoDeDisponibilidadeIT" --tests "*MontagemDeOpcoes*" --tests "*Categoria*" --tests "*HexagonalArchitectureTest"
./gradlew.bat :services:merchant-service:test --tests "*PermissaoDe*" --tests "*MembroTest" --tests "*MembroRepositorioJpaIT" --tests "*ConvidarIT"
cd ..
```

O script imprime `tratadores do catalog: 14 anotados, 14 na lista` e `ok, codigo: 13 arquivos novos, 45 trocas em 22 arquivos`.

**A previsão: tudo verde.** O `CorrecaoDoProdutoTest` tem 10 casos, o `CorrecaoDoCardapioIT`, 9, e o `PermissaoDeMarcarIT`, 2.

**O que ler no diff:** `Produto.corrigir`, `Produto.corrigirOpcao`, `CorrigirProdutoService.corrigir` e o `exigirPermissao` do
`MarcarDisponibilidadeService`.

## §5 · Os dois contratos

```bash
cd backend
./gradlew.bat :services:catalog-service:test --tests "*ContratoOpenApiIT" -Dopenapi.atualizar=true
./gradlew.bat :services:merchant-service:test --tests "*ContratoOpenApiIT" -Dopenapi.atualizar=true
cd ..
git diff --stat contracts/
grep -c "MARCAR_DISPONIBILIDADE\"" contracts/openapi/merchant-service.json
node -e "const d=require('./contracts/openapi/catalog-service.json');for(const[p,o]of Object.entries(d.paths))for(const[m,x]of Object.entries(o))if(m==='put')console.log(m,p.split('/catalog/')[1],Object.entries(x.responses).map(([c,r])=>c+(r.content?'+corpo':'')).join(' '))"
cd backend
./gradlew.bat :services:catalog-service:test --tests "*ContratoDeErrosIT" --tests "*ContratoOpenApiIT"
./gradlew.bat :services:merchant-service:test --tests "*ContratoDeErrosIT" --tests "*ContratoOpenApiIT"
cd ..
```

- Mudam os dois arquivos, e só eles. No `merchant`, **6** linhas ganham o valor novo, no fim da lista. No `catalog`, quatro operações e quatro
  esquemas a mais, e a descrição das duas marcações.
- O `node` lista sete `put`. Os quatro novos, com `200+corpo 400 401 403 404`. Nenhum `+corpo` num erro.
- As quatro classes verdes; o `ContratoDeErrosIT` do `catalog`, com 67 provocações.

## §6 · O front: os tipos, e os seis passos do `frontend.yml`

```bash
cd frontend
npm run tipos
git add src/api/generated
npm run format && npm run lint && npm run tipos:conferir && npm run typecheck && npm test -- --maxWorkers=2 && npm run build
cd ..
git status --short frontend/
```

Os seis passam, com **238** testes. Mudam os dois gerados, o `secoes.ts`, o `ConvidarParaEquipe.tsx`, dois javadocs e três testes. **O dono da loja tem a
`ALTERAR_PRODUTO` e a `MARCAR_DISPONIBILIDADE`, e o menu mostra uma "Disponibilidade" só**: é o caso novo do `MenuDoPainel.test.tsx`.

## §7 · As mutações, e as duas suítes inteiras

Cada uma com o arquivo copiado para `_to_delete/` antes, e restaurado da cópia depois, com `diff` vazio. A previsão vai no relatório antes de
rodar. O comando do `catalog` é `--tests "*CorrecaoDo*" --tests "*ContratoDeErrosIT"`; o da M5, no `merchant`, `--tests "*PermissaoDeMarcarIT"`.

| # | Onde | A troca | O que cai, e só isso |
|---|---|---|---|
| M1 | `Produto.corrigir` | saem as duas linhas que devolvem o nome e o preço, no `catch` | na unidade, `publicado_com_preco_zero` e `publicado_que_ficaria_de_graca` |
| M2 | `Opcao.corrigida` | `disponibilidade` vira `Disponibilidade.inicial()` | na unidade, `corrige_a_opcao` |
| M3 | `MarcarDisponibilidadeService.exigirPermissao` | sai a condição da `MARCAR_DISPONIBILIDADE` | no `CorrecaoDoCardapioIT`, o 8 |
| M4 | `CorrigirProdutoService.alterar` | `ALTERAR_PRODUTO` vira `VER_PRODUTO` | no `CorrecaoDoCardapioIT`, o 8. No contrato, seis provocações: o 400 e o 404 do produto, do grupo e da opção, porque a pessoa delas só tem a `ALTERAR_PRODUTO` |
| M5 | `V11__…sql` | `'ALTERAR_PRODUTO'` do `where` vira `'CRIAR_PRODUTO'` | no `PermissaoDeMarcarIT`, os dois |

A M1 e a M2 já caíram assim no clone, com os dublês da P3.

Depois da última restauração:

```bash
cd backend
./gradlew.bat :services:catalog-service:test :services:merchant-service:test
cd ..
git status --short
```

## §8 · Os documentos e o razão

```bash
node e12/aplica-e12.mjs docs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat -- docs/
grep -rIn "Nada se corrige\|continuam só no agregado\|Nenhum documento o cita\|mais três:\|Publicar e marcar\|enquanto você marcava" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=e12 --exclude-dir=n2 --exclude-dir=dist --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json | cut -c1-200
```

O script diz `ok, docs: 13 arquivos, 39 trocas; recorte 125 → 126; vindas 68 → 69; contam 151 → 152; numeradas 154 → 155`.

| Arquivo | O que muda |
|---|---|
| `ADR-093-…` | **nova** |
| ADRs 011, 064, 077 e 086, e o índice | uma emenda cada: a permissão; o renomear; o corrigir; a fatia 4 que espera o meio a meio |
| `catalogo.md`, `estabelecimento.md` | a correção e a regra do publicado; a permissão e quem a tem |
| `PRD.md`, `marco-2.md` | o **3.1i**, vazio; as 3.1f, 3.1g e 3.1h com rota e teste, sem tela; a 3.2d com as três colunas; o estado |
| `premissas-do-front.md`, `o-cardapio-por-foto.md` | as frases que diziam que não há rota de corrigir, e que nenhum documento cita o meio a meio |
| `dividas.md` | a linha **155**; a **106** passa a *"Sim"*; a **58** perde o renomear |

- **O razão, depois:** o recorte sobe **um**, a segunda passada fica em **28**, e as numeradas vão a **155**.
- **A busca da regra 15 dá onze linhas, e as onze ficam.** Três no front (`disponibilidade.ts`:83 e `ProdutoAberto.test.tsx`:229 e :231): é a frase do
  cliente ao marcar, e a tela continua marcando. Duas na ADR-052 e na 055, que citam a frase antiga do servidor na data delas. Três na ADR-077 — o corpo, a
  emenda da R-22 e a desta rodada — e uma na ADR-090, que a cita. Uma no `catalogo.md`, que é a frase nova. E uma na ADR-070, que fala da equipe.

## §9 · O relatório e os commits

**O relatório**, que vira o `docs/rodadas/E-12/RELATORIO.md`: o §0; a §2; o vermelho da §3, com os códigos; o verde; os sete `put` do contrato; os seis passos do
front; as mutações, previsto e obtido; os testes do `catalog`, do `merchant` e do front, em número, antes e depois; a resposta do
`revisor-de-diff`; o razão, antes e depois; a busca da regra 15.

**Dois commits:**

```
feat(catalog): o cardápio se corrige — produto, grupo, opção e seção —, e marcar o que acabou ganha permissão própria (ADR-093)
```

com `backend/`, `contracts/` e `frontend/`; e

```
docs: a ADR-093, as emendas das ADRs 011, 064, 077 e 086, o meio a meio no PRD, e o razão
```

com `docs/`, **e `docs/rodadas/E-12/`**. Depois, `git push`, e a pipeline: `catalog-service`, `merchant-service`, `frontend` e `contracts` verdes.

**A pilha local não muda nesta rodada.** Ela se reconstrói na rodada das telas.
