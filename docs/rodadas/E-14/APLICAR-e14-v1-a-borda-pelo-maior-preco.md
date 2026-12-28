# E-14 v1 — a borda pelo maior preço

⚠ **Rodada de código, pequena, só no domínio do `catalog`.** A `metodo-delivery-platform` vale: o `revisor-de-pacote` antes do
primeiro comando, o `revisor-de-diff` antes do commit de código. Sem rota, sem campo, sem migration e sem contrato novo.

⚠ **Vem depois da E-13 e antes da W-M.** A W-M reconstrói o `catalog` na pilha local uma vez só, e esta mudança tem de estar dentro.

**A pasta `e14/`** tem este arquivo, o `aplica-e14.mjs` e o `codigo.json`, com as trocas literais. Não há arquivo novo.

**O que a rodada faz:**

1. **A escolha da pizza inteira cobra sempre o maior preço.** Com o Catupiry a 8 na Calabresa e a 10 no Camarão, a borda custa 10, dita
   em um sabor ou nos dois. É a resposta do Rafael, de 28/12/2026, à pergunta em aberto do relatório da E-13: *"cobrar sempre o maior
   preço quando a escolha é da pizza inteira"*;
2. **A frase do preço que não fica positivo** passa a dizer *"suba o preço do produto ou diminua o desconto das opções"*. A de hoje só
   fala dos acréscimos, e desde a E-12 quem baixa o preço base também a lê. É escolha da rodada;
3. **Uma frase velha no `CLAUDE.md`:** o `ProdutoDocumento` não é o único com `@Version`. O relatório da E-13 a apontou.

**O que não muda:** o adicional de uma metade segue o preço do sabor em que foi dito; o desconto da pizza inteira, a cotação comum, as
recusas e as três rotas.

**O critério:** o 3.1i continua em parte, com os mesmos testes. A linha dele no `marco-2.md` não muda.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A e14/
ls e14/APLICAR-*.md
echo "== controles (têm de dar 1, 1 e 0):"
ls docs/architecture/decisions | grep -c "^ADR-094-"
grep -c "descontoDitoNoOutro(List" backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/domain/model/MeioAMeio.java
grep -c "E-14" docs/architecture/decisions/README.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a **E-13** (`8192dad`). **Anote o hash curto**: é o `<commit-de-partida>` da §6.
- O `git status` mostra só `e14/`, `n2/` e, se o Windows ainda a segura, `e13/`.
- O `razao.mjs`: **127 · 28 · 157**. Nenhum workflow vermelho.

## §1 · As premissas

Medidas em 28/12/2026 num clone de `8192dad`. **O clone não alcança o Gradle.**

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas casam uma vez cada, e o resultado é o código revisado | medida: os três passos numa cópia limpa, comparada arquivo a arquivo |
| P2 | A conta está certa | medida: `MeioAMeioTest` e `CorrecaoDoProdutoTest`, 25 verdes, com `javac` 21 e dublês do JUnit e do AssertJ |
| P3 | O preço continua maior que zero | lida: a parte do desconto é a mesma de antes, e o que mudou só soma |
| P4 | Nenhum teste de integração afirma o preço antigo da borda | lida: o `MeioAMeioIT` não usa borda. **A suíte da §5 confere** |
| P5 | A frase nova cabe nos testes | lida: só o `ErroDoCatalogoTest` a cita. **Não rodou aqui** |
| P6 | O contrato não muda | lida: nenhuma anotação nem DTO tocado. A §5 confere |

## §2 · As medições

```bash
grep -rn "ajuste os acréscimos negativos" backend frontend/src contracts --include=*.java --include=*.ts --include=*.tsx --include=*.json | cut -c1-170
grep -n "Borda\|Catupiry" backend/services/catalog-service/src/test/java/com/deliveryplatform/catalog/integration/MeioAMeioIT.java; echo "borda=$?"
echo "== controle (tem de achar):"
grep -c "Tamanho" backend/services/catalog-service/src/test/java/com/deliveryplatform/catalog/integration/MeioAMeioIT.java
grep -n "MeioAMeio\|ADR-094\|TratadorDeErros" docs/dividas.md | cut -c1-120
```

- **Duas** linhas com a frase: o `TratadorDeErros` e o teste dele. `borda=1`, e o controle acha.
- **O que as linhas do razão pedem:** a **156** cita a constante `SABORES` do `MeioAMeio.java`, que fica; a **157** é do tamanho com dois
  nomes, e continua. A **52** é do `detail` com a mensagem da exceção, e a frase nova é fixa. As outras citam o arquivo ou a ADR de passagem.

## §3 · Os testes primeiro — o vermelho

```bash
node e14/aplica-e14.mjs testes
cd backend
./gradlew.bat :services:catalog-service:test --tests "*MeioAMeioTest" --tests "*ErroDoCatalogoTest"
cd ..
```

O script diz `ok, testes: 0 arquivos novos, 2 trocas em 2 arquivos`. **A previsão: dois vermelhos.**

- `MeioAMeioTest`, `borda_pelo_maior_preco`: espera 80, e vem 78. Medido no clone;
- `ErroDoCatalogoTest`, `publicacao_preco_nao_positivo`: a frase antiga.

## §4 · O código — o verde

```bash
node e14/aplica-e14.mjs codigo
cd backend
./gradlew.bat :services:catalog-service:test --tests "*MeioAMeio*" --tests "*Cotacao*" --tests "*ErroDoCatalogoTest" --tests "*HexagonalArchitectureTest"
cd ..
```

O script diz `ok, codigo: 0 arquivos novos, 5 trocas em 2 arquivos`. **A previsão: tudo verde**, com 15 casos no `MeioAMeioTest`.

**O que ler no diff:** o `adicionaisDe`, que substitui o `descontoDitoNoOutro`. Antes, só o desconto dito no outro sabor contava aqui; agora
conta a escolha, com o preço que ela tem neste sabor, e o laço do `juntar` separa o que soma do que desconta.

## §5 · As mutações, e a suíte inteira

Cada uma com o arquivo copiado para `_to_delete/` antes, e restaurado da cópia depois, com `diff` vazio. O comando é `--tests "*MeioAMeioTest"`.

| # | Onde, no `MeioAMeio` | A troca | O que cai, e só isso |
|---|---|---|---|
| M1 | `adicionaisDe` | `dele.acrescimo()` vira `opcao.acrescimo()` | `borda_pelo_maior_preco` e `desconto_da_pizza_inteira` |
| M2 | `juntar` | `? um : outro` vira `? outro : um` | `borda_pelo_maior_preco` e `adicional` |
| M3 | `adicionaisDe` | a última condição do `if`, a do `ditos.add`, vira `false` | `desconto_da_pizza_inteira` |
| M4 | `adicionaisDe` e `opcaoDaPizza` | saem as duas conferências do `daPizzaInteira` | `borda_pelo_maior_preco`, `adicional` e `desconto` |

As quatro já caíram assim no clone. Depois da última restauração:

```bash
cd backend
./gradlew.bat :services:catalog-service:test
cd ..
git status --short
```

**A previsão: 473 testes, todos verdes**, um a mais que na E-13. O `git status` não mostra `contracts/` nem `frontend/`.

## §6 · Os documentos

```bash
node e14/aplica-e14.mjs docs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat -- docs/ CLAUDE.md
grep -rIn "o preço daquele\|a borda também\|ajuste os acréscimos\|único do repositório\|menos no grupo opcional" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=e13 --exclude-dir=e14 --exclude-dir=n2 --exclude-dir=dist --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json | cut -c1-200
```

O script diz `ok, docs: 7 arquivos, 10 trocas; nenhuma linha no razão`.

| Arquivo | O que muda |
|---|---|
| ADR-094, e o índice | a emenda com a decisão do Rafael, que muda o passo 3 da Decisão 6 |
| ADR-086, e o índice | a emenda com o que a fatia 4 herda: a linha da cotação não guarda o preço da borda cobrada pelo outro sabor |
| `catalogo.md`, `pedido.md` | a conta do meio a meio; o que o pedido tem de congelar |
| `dividas.md` | só o cabeçalho: a E-14 e o commit de partida |
| `CLAUDE.md` | a armadilha do `@Version`, que valia só até a E-3b |

- **O razão fica em 127 · 28 · 157.**
- **A busca da regra 15 dá três linhas, e as três ficam:** o corpo da ADR-094, que a emenda corrige; a própria emenda, que o cita; e a
  ADR-044, que fala de outra borda.

## §7 · O relatório e os commits

**O relatório**, que vira o `docs/rodadas/E-14/RELATORIO.md`: o §0; a §2; o vermelho; as mutações, previsto e obtido; os testes do `catalog`,
antes e depois; a resposta do `revisor-de-diff`; o razão; a busca da regra 15.

**Dois commits:**

```
feat(catalog): no meio a meio, a escolha da pizza inteira custa o maior preço, e a frase do preço diz como consertar
```

com `backend/`; e

```
docs: as emendas das ADRs 086 e 094, e a armadilha do @Version
```

com `docs/`, `CLAUDE.md` e `docs/rodadas/E-14/`. Depois, `git push`, e a pipeline: `catalog-service` verde.

**Nenhum contêiner se reconstrói aqui:** a W-M faz isso, uma vez só.
