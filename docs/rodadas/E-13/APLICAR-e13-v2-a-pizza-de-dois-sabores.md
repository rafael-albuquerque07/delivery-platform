# E-13 v2 — a pizza de dois sabores (o back)

⚠ **Rodada de código, só no `catalog`.** A `metodo-delivery-platform` e a `novo-caso-de-uso` valem juntas: o
`revisor-de-pacote` antes do primeiro comando, o `revisor-de-diff` antes do commit de código.

⚠ **Vem depois da E-12 e da W-L.** A E-12 escreve a ADR-093, a linha 155 do razão e o critério 3.1i. Se ela não estiver no
`main`, pare.

**A v2 substitui a v1, que não foi aplicada.** Ela acrescenta uma leitura: quais pizzas da seção combinam entre si. A v1
deixava isso para a tela, e a tela teria de copiar a regra do domínio.

**A pasta `e13/`** tem este arquivo, o `aplica-e13.mjs`, o `codigo.json` com as trocas literais, os arquivos novos em
`novos/`, no caminho em que entram, e a ADR-094 em `textos/`.

**O que a rodada faz:**

1. **Dois `PUT`**, sob `ALTERAR_PRODUTO`: a seção liga o meio a meio e escolhe a regra de preço; o produto é a exceção;
2. **A cotação aceita um segundo sabor** por item, em `outrosSabores`, confere se os dois combinam e faz o preço;
3. **A leitura mostra:** a seção diz a regra, e o produto e a lista dizem `aceitaMeioAMeio`;
4. **Um `GET`** diz ao lojista quais pizzas da seção combinam, sob `VER_PRODUTO`.

**Decisões do Rafael que ela registra, de 27/12/2026:** a loja escolhe a conta e a média é o padrão, com aviso na tela sobre os
Procons; dois sabores, e a forma pronta para mais; o adicional de uma metade custa o preço cheio, uma vez; liga-se na
seção, com exceções; o grupo de escolha única vale para a pizza inteira; os tamanhos se casam pelo nome; o desconto numa metade
vale pela metade; o servidor diz quais combinam. **De 28/12/2026:** o desconto da escolha única vale inteiro; o tamanho que
falta em um dos sabores é 409.

**O critério:** 3.1i, provado pelo `MeioAMeioIT`, 1 e 2. Fica sem tela até a rodada do front, e por isso em parte.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A e13/ e13/textos/
ls e13/APLICAR-*.md
echo "== controles (têm de dar 1, 1, 0 e 1):"
grep -c "^| 155 " docs/dividas.md
ls docs/architecture/decisions | grep -c "^ADR-093-"
ls docs/architecture/decisions | grep -c "^ADR-094-"
grep -c "^| 3.1i " docs/marcos/marco-2.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` com a **E-12** e a **W-L**, igual ao `origin/main`. **Anote o hash curto**: é o `<commit-de-partida>` da §8.
- O `git status` mostra só `e13/` e `n2/` fora do git. Só o `APLICAR-e13-v2-…` na pasta.
- O `razao.mjs` é o **antes** da §8: numeradas **155**, sem falta e sem repetida. Nenhum workflow vermelho.

## §1 · As premissas

Medidas em 27/12/2026 num clone de `e4532eb` com a E-12 aplicada por cima; o código, sobre o mesmo `catalog`. **O clone não alcança o Gradle.**

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas do `codigo.json` casam uma vez cada, e o resultado é o código revisado | medida: os três passos rodados numa cópia limpa, comparada arquivo a arquivo |
| P2 | O código do `catalog` compila | medida em parte: `javac` 21 sobre os controladores, o tratador, os mapeadores e os casos de uso, com dublês das bibliotecas — zero erros. Os testes de integração e o `ErroDoCatalogoTest`, só a sintaxe |
| P3 | A conta está certa | medida em parte: o `MeioAMeioTest`, 12 verdes, com dublês do JUnit e do AssertJ |
| P4 | O 400 vence o 409, os dois sabores esgotados vão para a lista, e o item comum não lê a seção | medida em parte: o `CotarItensService` rodado com repositórios de mentira |
| P5 | O contrato novo não quebra o front | lida: os campos gerados das respostas são opcionais em `catalog.ts`, e nenhuma tela monta o corpo da cotação. **O `npm` não rodou para esta rodada** |
| P6 | Documento sem os campos novos se lê como *não aceita* e *não é exceção* | lida nos mapeadores; o `MeioAMeioIT` 6 prova contra o Mongo |
| P7 | Ninguém chama a cotação ainda | a §2 reconfere |

## §2 · As medições

```bash
C=backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog
grep -rn "@PutMapping(path" $C/api/controller
grep -c "^\s*@ExceptionHandler(" $C/api/error/TratadorDeErros.java
grep -rn "new LinhaCotada(\|new ItemACotar(\|new CotarItensService(" backend --include=*.java
grep -rln "catalog/quote" backend frontend/src --include=*.java --include=*.ts --include=*.tsx
grep -rn "MeioAMeio" backend contracts frontend/src; echo "nova=$?"
echo "== controle (tem de achar):"; grep -rln "LinhaCotada" backend --include=*.java
grep -n "ADR-052\|ADR-018\|ADR-088" docs/dividas.md | cut -c1-110
```

- **Sete** `@PutMapping` e **14** tratadores. Um `new LinhaCotada(`, no `Produto`; um `new ItemACotar(`, no `CotacaoRequest`; nenhum
  `new CotarItensService(`.
- A rota da cotação aparece em cinco arquivos: três do `catalog`, o contrato gerado do front, e um comentário do
  `ContextoDeAcessoController`, no `merchant`. **Se outro serviço a chamar, pare:** a P7 caiu.
- `nova=1`, e o controle acha.
- **O que as linhas do razão pedem:** a **27** (a segunda coleção com mais de um escritor concorrente) foi paga antes de disparar, porque
  a categoria nasceu com `@Version`; a frase *"Hoje só a rota de criar escreve nela"* ficou falsa na E-12, e a §8 a conserta.

## §3 · Os testes primeiro — o vermelho

```bash
node e13/aplica-e13.mjs testes
cd backend
./gradlew.bat :services:catalog-service:test --tests "*MeioAMeioIT" --tests "*catalog.integration.ContratoDeErrosIT"
cd ..
```

O script diz `ok, testes: 1 arquivos novos, 2 trocas em 1 arquivos`. **A previsão:**

- **`MeioAMeioIT`: dez vermelhos.** O 1, o 2, o 4, o 5, o 9 e o 10 caem no `PUT` que não existe, e o 8, no `GET`, com **404**. O 3, o 6 e o 7 esperam 409 e recebem
  **200**: o `outrosSabores` é um campo desconhecido, e a cotação vende a pizza inteira;
- **`ContratoDeErrosIT`: 12 provocações vermelhas**, as das três rotas novas. As outras 67 e os casos fixos, verdes.

## §4 · O código — o verde

```bash
node e13/aplica-e13.mjs codigo
git add -N backend/
cd backend
./gradlew.bat :services:catalog-service:test --tests "*MeioAMeio*" --tests "*Cotacao*" --tests "*ErroDoCatalogoTest" --tests "*ProdutoMapperTest" --tests "*Categoria*" --tests "*CorrecaoDo*" --tests "*HexagonalArchitectureTest"
cd ..
```

O script imprime `tratadores do catalog: 14 anotados, 14 na lista` e `ok, codigo: 13 arquivos novos, 64 trocas em 20 arquivos`.

**A previsão: tudo verde.** O `MeioAMeioTest` tem 14 casos, e o `MeioAMeioIT`, 10. O `CotacaoControllerIT` passa sem ter mudado: é a prova de
que o item comum é o mesmo.

**O que ler no diff:** `MeioAMeio.regraDe`, `MeioAMeio.juntar`, `MeioAMeio.separar` e o laço do `CotarItensService`.

## §5 · O contrato

```bash
cd backend
./gradlew.bat :services:catalog-service:test --tests "*ContratoOpenApiIT" -Dopenapi.atualizar=true
cd ..
git diff --stat contracts/
node -e "const d=require('./contracts/openapi/catalog-service.json');for(const[p,o]of Object.entries(d.paths))for(const[m,x]of Object.entries(o))if(m==='put'||p.endsWith('/meio-a-meio'))console.log(m,p.split('/catalog/')[1],Object.entries(x.responses).map(([c,r])=>c+(r.content?'+corpo':'')).join(' '))"
node -e "const s=require('./contracts/openapi/catalog-service.json').components.schemas;for(const n of ['Item','SaborPedido','Linha','SaborDaLinha','CategoriaResponse','ProdutoResumoResponse','SaboresQueCombinamResponse','SaborResponse','EscolhaResponse'])console.log(n,Object.keys(s[n].properties).join(' '))"
cd backend
./gradlew.bat :services:catalog-service:test --tests "*ContratoDeErrosIT" --tests "*ContratoOpenApiIT"
cd ..
```

- Muda um arquivo só. O primeiro `node` lista **nove** `put` e **um** `get`; os três novos, com `200+corpo 400 401 403 404`. Nenhum `+corpo` num erro.
- O segundo mostra `outrosSabores` em `Item` e em `Linha`, `regraDoMeioAMeio` em `Linha`, `meioAMeio` em `CategoriaResponse` e
  `aceitaMeioAMeio` em `ProdutoResumoResponse`; e os três esquemas da leitura, com `sabores escolhas`, `produtoId nome` e `grupo opcoes`.
- As duas classes verdes; o `ContratoDeErrosIT`, com 79 provocações.

## §6 · O front: os tipos, e os seis passos do `frontend.yml`

```bash
cd frontend
npm run tipos
git add src/api/generated
npm run format && npm run lint && npm run tipos:conferir && npm run typecheck && npm test -- --maxWorkers=2 && npm run build
cd ..
git status --short frontend/
```

Os seis passam, com os testes que a E-12 deixou: **238**. Muda só o `generated/catalog.ts`. Se o `typecheck` cair, pare e reporte: a P5 caiu.

## §7 · As mutações, e a suíte inteira

Cada uma com o arquivo copiado para `_to_delete/` antes, e restaurado da cópia depois, com `diff` vazio. A previsão vai no relatório antes de
rodar. O comando é `--tests "*MeioAMeio*" --tests "*catalog.integration.ContratoDeErrosIT"`.

| # | Onde | A troca | O que cai, e só isso |
|---|---|---|---|
| M1 | `MeioAMeio.juntar` | `RegraDoMeioAMeio.parteDe(descontos)` vira `descontos.stream().reduce(Money.ZERO, Money::mais)` | na unidade, `desconto` e `desconto_da_pizza_inteira` |
| M2 | `MeioAMeio.daPizzaInteira` | ganha `&& grupo.obrigatorio()` | na unidade, `borda` e `desconto_da_pizza_inteira` |
| M3 | `Categoria.aceitarMeioAMeio` | o `MEDIA` do padrão vira `MAIS_CARA` | na unidade, `a_regra_da_secao` e `nao_combinam`; no `MeioAMeioIT`, o 1 |
| M4 | `MeioAMeio.regraDe` | sai a comparação dos `obrigatoriosDaPizza` | na unidade, `nao_combinam` |
| M5 | `CotarItensService.cotar` | o `if` do `catch` sai, e a recusa é lançada na hora | no `MeioAMeioIT`, o 7 |
| M6 | `DefinirMeioAMeioService.exigirPermissao` | `ALTERAR_PRODUTO` vira `VER_PRODUTO` | no contrato, os dois 404 das rotas novas, porque a pessoa delas só tem a `ALTERAR_PRODUTO` |
| M7 | `ConsultarMeioAMeioService.daSecao` | sai o filtro do `aceitaMeioAMeio` | no `MeioAMeioIT`, o 8 |
| M8 | `MeioAMeio.juntar` | sai o `.mais(descontoDitoNoOutro(…))` | na unidade, `desconto_da_pizza_inteira` |
| M9 | `MeioAMeio.exigirMesmaEscolhaDaPizza` | sai o `if` do `naoCombinam` | na unidade, `tamanho_que_falta_em_um` |

As quatro primeiras já caíram assim na unidade, no clone.

Depois da última restauração:

```bash
cd backend
./gradlew.bat :services:catalog-service:test
cd ..
git status --short
```

## §8 · Os documentos e o razão

```bash
node e13/aplica-e13.mjs docs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat -- docs/
grep -rIn "uma ida ao banco\|só nasce, e nada\|modelo soma acréscimos\|modelo de hoje soma\|Hoje só a rota de criar\|preço que a loja usa\|a 3.1i não tem nada\|os treze motivos" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=e13 --exclude-dir=n2 --exclude-dir=dist --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json | cut -c1-200
```

O script diz `ok, docs: 11 arquivos, 29 trocas; recorte 126 → 127; vindas 69 → 70; contam 152 → 154; numeradas 155 → 157`.

| Arquivo | O que muda |
|---|---|
| `ADR-094-…` | **nova** |
| ADRs 018, 086 e 088, e o índice | uma emenda cada: o item de dois sabores; o que a fatia 4 e a tela herdam; a cotação |
| `catalogo.md`, `pedido.md` | os dois campos, a conta e as recusas; o que o pedido congela a mais |
| `PRD.md`, `marco-2.md` | o **3.1i** com rota e teste, sem tela; o estado |
| `o-cardapio-por-foto.md` | a frase que dizia que o sistema não sabe escrever o meio a meio |
| `dividas.md` | as linhas **156** e **157**; a **27**, com os dois escritores da categoria |

- **O razão, depois:** o recorte sobe **um**, a segunda passada fica em **28**, e as numeradas vão a **157**.
- **A busca da regra 15 dá cinco linhas, e as cinco ficam.** O javadoc do `ProdutoRepositorio`, que fala de ler os produtos, e é verdade. O `PRD.md` e o
  `marco-2.md`, com o texto do critério. A ADR-088, no corpo, que a emenda desta rodada corrige. E a ADR-093, na data dela.

## §9 · O relatório e os commits

**O relatório**, que vira o `docs/rodadas/E-13/RELATORIO.md`: o §0; a §2; o vermelho da §3, com os códigos; o verde; os nove `put`, o `get` e os nove esquemas do
contrato; os seis passos do front; as mutações, previsto e obtido; os testes do `catalog` e do front, em número, antes e depois; a resposta do
`revisor-de-diff`; o razão, antes e depois; a busca da regra 15.

**Dois commits:**

```
feat(catalog): a pizza de dois sabores — a seção liga, a loja escolhe a conta, e a cotação faz o preço (ADR-094)
```

com `backend/`, `contracts/` e `frontend/`; e

```
docs: a ADR-094, as emendas das ADRs 018, 086 e 088, o critério 3.1i, e o razão
```

com `docs/`, **e `docs/rodadas/E-13/`**. Depois, `git push`, e a pipeline: `catalog-service`, `frontend` e `contracts` verdes.

**A pilha local não muda nesta rodada.** Ela se reconstrói na rodada das telas.
