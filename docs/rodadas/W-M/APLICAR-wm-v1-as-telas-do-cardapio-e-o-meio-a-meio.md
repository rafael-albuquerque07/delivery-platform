# W-M v1 — as telas do cardápio, e o meio a meio

⚠ **Rodada de front, sem código de back e sem migration nova.** A `metodo-delivery-platform` vale: o `revisor-de-pacote` antes
do primeiro comando, o `revisor-de-diff` antes do commit de código. **No fim, ela reconstrói o `merchant` e o `catalog` na pilha
local** (§9), por decisão do Rafael.

⚠ **Vem depois da E-12 e da E-13 v2**, que criam as sete rotas que ela chama. Se uma das duas não estiver no `main`, pare.

**A pasta `wm/`** tem este arquivo, o `aplica-wm.mjs`, o `codigo.json` com as trocas literais e os arquivos novos em `novos/`.

**O que a rodada faz:**

1. **Um "Corrigir" ao lado de cada coisa**, no produto aberto a partir do cardápio: o produto, cada grupo e cada opção. Vale no ar
   e fora dele;
2. **Renomear a seção**, no título dela;
3. **O meio a meio da seção:** ligar, escolher a média ou a mais cara, com o aviso dos Procons, tirar um sabor da mistura, e ver
   quais combinam;
4. **A frase do produto no ar** passa a dizer *"Para criar um grupo novo, tire o produto do ar."* A antiga ficou falsa;
5. **A descrição do produto** aparece na tela dele. Até aqui, quem a digitava não a via de novo.

**As decisões do Rafael que ela segue:** tudo o que se cadastra se corrige (ADR-090); a loja escolhe a conta do meio a meio, a
média é o padrão, e a tela avisa o que os Procons dizem (ADR-094, de 27/12/2026); o `merchant` se reconstrói uma vez só, quando as
telas do cardápio estiverem prontas.

**As escolhas da rodada**, que o Rafael pode mudar: um formulário por vez; o "Corrigir" some para quem não tem `ALTERAR_PRODUTO`;
tirar um sabor da mistura grava no toque, sem botão de salvar; e o rearme das linhas 57 e 58 do razão.

**Os critérios:** a **3.1f**, a **3.1g** e a **3.1h** ganham a tela. A **3.1i** ganha só a da configuração: montar uma pizza de dois
sabores é da tela de lançar o pedido. Nenhum foi andado por uma pessoa.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A wm/
ls wm/APLICAR-*.md
echo "== controles (têm de dar 1, 1, 4 e 1):"
ls docs/architecture/decisions | grep -c "^ADR-093-"
ls docs/architecture/decisions | grep -c "^ADR-094-"
grep -c "^| 3.1[fghi] .* | — | em parte: .* A tela: nenhum | — |$" docs/marcos/marco-2.md
grep -c "^| 157 " docs/dividas.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a E-12 e a E-13 dentro. **Anote o hash curto**: é o `<commit-de-partida>` da §7.
- O `git status` mostra só `wm/` e `n2/`. O `razao.mjs` é o **antes** da §7. Nenhum workflow vermelho.

## §1 · As premissas

Medidas em 27/12/2026 num clone de `e4532eb` com a E-12 e a E-13 v2 aplicadas por cima. **O clone não alcança o Gradle; alcança
o npm.**

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas do `codigo.json` casam uma vez cada | medida: os três passos rodados numa cópia limpa |
| P2 | O front passa | medida: `format`, `lint`, `typecheck`, `build` e a suíte, com o contrato das duas rodadas **escrito à mão** pelos DTOs |
| P3 | Os nomes e os campos do contrato são os dos DTOs | **a §2 confere no contrato de verdade.** É a premissa que pode cair |
| P4 | As telas cabem no celular | olhada: 390 pixels, com o servidor de mentira |
| P5 | `PUT` com `aceita: false` devolve a seção sem regra, e com `aceita: true` sem regra devolve `MEDIA` | lida: `Categoria.aceitarMeioAMeio` e `recusarMeioAMeio`, na E-13 |
| P6 | O 400 e o 404 das correções trazem `detail` | lida: `TratadorDeErros` do `catalog` |

## §2 · As medições

```bash
node -e "const s=require('./contracts/openapi/catalog-service.json').components.schemas;for(const n of ['CorrecaoDeProdutoRequest','CorrecaoDeGrupoRequest','CorrecaoDeOpcaoRequest','CorrecaoDeCategoriaRequest','MeioAMeioDaSecaoRequest','MeioAMeioDoProdutoRequest','SaboresQueCombinamResponse','SaborResponse','EscolhaResponse','CategoriaResponse','ProdutoResumoResponse'])console.log(n,s[n]?Object.keys(s[n].properties).join(' '):'NAO EXISTE')"
grep -rn "Para mudar os grupos" frontend/src
grep -n "metodo: 'PUT'" frontend/src/api/cardapio.ts
grep -n "@PutMapping\|@GetMapping" backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/api/controller/CorrecaoDoCardapioController.java backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/api/controller/MeioAMeioController.java | cut -d: -f3-
```

- **Nenhum `NAO EXISTE`**, e os campos: `categoriaId nome descricao precoBase modoDeControle`; `nome minEscolhas maxEscolhas`;
  `nome acrescimo`; `nome`; `aceita regra`; `aceita`; `sabores escolhas`; `produtoId nome`; `grupo opcoes`; `meioAMeio` na seção, e
  `aceitaMeioAMeio` no resumo. A ordem não importa. **Se um nome for outro, pare e cole.**
- Cinco linhas com a frase antiga: o javadoc, a tela e três nos testes. **Um** `PUT` no `cardapio.ts`, o de publicar.
- Seis `@PutMapping` e um `@GetMapping` nos dois controladores.
- **O que as linhas do razão pedem:** a **57** e a **58** disparam — é *"a primeira tela que renomeie"* —, e a resposta é o rearme da
  ADR-064: renomear está pago, e reordenar, ativar e desativar esperam quem peça. A **110** continua de pé, com a frase nova no
  comando. A **155** (duas pessoas editando o mesmo produto) continua *"Não"*.

## §3 · Os testes primeiro — o vermelho

```bash
node wm/aplica-wm.mjs testes
cd frontend
npm test -- --maxWorkers=2
cd ..
```

O script diz `ok, testes: 2 arquivos novos, 3 trocas em 1 arquivos`. **A previsão, medida no clone: 18 casos vermelhos, em três arquivos.**

- `FormulariosDeCorrigir.test.tsx`, os **7**;
- `MeioAMeioDaSecao.test.tsx`, **9 dos 10**: o 8 nasce verde, porque prova o que quem não tem a permissão não vê;
- `ProdutoAberto.test.tsx`, o M4 e o M6b, pela frase nova. Os outros, verdes.

## §4 · O código — o verde

```bash
node wm/aplica-wm.mjs codigo
cd frontend
npm run format && npm run lint && npm run tipos:conferir && npm run typecheck && npm test -- --maxWorkers=2 && npm run build
cd ..
git status --short frontend/
```

O script diz `ok, codigo: 3 arquivos novos, 40 trocas em 7 arquivos`. **A previsão: os seis passos verdes, com 17 testes a mais** — de 238 a 255.

**Se o `typecheck` cair num tipo do contrato**, a P3 caiu: pare e cole a mensagem, sem consertar com `as`.

**O que ler no diff:** o `FormulariosDeCorrigir.tsx`, o `MeioAMeioDaSecao.tsx`, o `corrigindo` do `ProdutoAberto.tsx` e as
`secoesDevolvidas` do `CardapioPorSecao.tsx`.

## §5 · As mutações

Cada uma com o arquivo copiado para `_to_delete/` antes, e restaurado da cópia depois, com `diff` vazio. O comando é `npm test -- --maxWorkers=2`.

| # | Onde | A troca | O que cai, e só isso |
|---|---|---|---|
| M1 | `FormulariosDeCorrigir.tsx`, `CorrigirOpcao` | o `opcao.id` do `corrigirOpcao` vira `grupoId` | `FormulariosDeCorrigir`, o 4 |
| M2 | `FormulariosDeCorrigir.tsx`, `CorrigirProduto` | sai a opção *"Escolha a seção"* | `FormulariosDeCorrigir`, o 7 |
| M3 | `MeioAMeioDaSecao.tsx` | o aviso dos Procons troca `regra === 'MAIS_CARA'` por `gravacao.salvo` | `MeioAMeioDaSecao`, o 3 |
| M4 | `MeioAMeioDaSecao.tsx` | sai o `definirRegra(voltou.meioAMeio ?? 'MEDIA')` | `MeioAMeioDaSecao`, o 4 |
| M5 | `MeioAMeioDaSecao.tsx` | sai o `definirGeracao` ao mudar um sabor | `MeioAMeioDaSecao`, o 5 |
| M6 | `MeioAMeioDaSecao.tsx` | `quantos < 2` vira `quantos < 1` | `MeioAMeioDaSecao`, o 7 |
| M7 | `MeioAMeioDaSecao.tsx` | a `key` volta a ser só `geracao` | `MeioAMeioDaSecao`, o 10 |

As seis primeiras já caíram assim no clone; a M7 nasceu com o `maos-wm.js`.

## §6 · O que não se faz aqui

Nenhuma rota, nenhum teste de back, e **nenhuma passagem**: quem anda as telas é o Rafael, na N-2, que recomeça do dia 1 com a folha refeita.

## §7 · Os documentos e o razão

```bash
node wm/aplica-wm.mjs docs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat -- docs/
grep -rIn "Para mudar os grupos\|e não têm tela;\|não têm tela; a 3.2d\|se no marco 8 gerar" docs frontend/src --exclude-dir=rodadas --exclude-dir=node_modules | cut -c1-200
```

O script diz `ok, docs: 10 arquivos, 33 trocas; nenhuma linha nova no razão`.

| Arquivo | O que muda |
|---|---|
| ADRs 064, 067, 079, 093 e 094, e o índice | uma emenda cada: o rearme das seções; o título da seção; o "Corrigir" e a frase do §3; as telas das duas últimas |
| `premissas-do-front.md` | a linha das escritas do catálogo; e quem diz quais sabores combinam |
| `marco-2.md` | a **3.1f**, a **3.1g** e a **3.1h** com tela; a **3.1i** com a da configuração; o estado |
| `emissao-fiscal-onde-mora-o-certificado.md` | a pergunta 5 ao advogado, que citava só o marco 8. O Rafael a deixou para esta rodada |
| `dividas.md` | a **57** e a **58** vão a *"Rearmado"*; a **110** ganha a frase nova no comando |

- **O razão, depois, tem os mesmos números do §0.**
- **A busca da regra 15 dá uma linha, e ela fica:** o corpo da ADR-079, que a emenda corrige.

## §8 · O relatório e os commits

**O relatório**, que vira o `docs/rodadas/W-M/RELATORIO.md`: o §0; a §2, com os campos do contrato; o vermelho; os seis passos; as mutações, previsto e
obtido; os testes do front, antes e depois; a resposta do `revisor-de-diff`; o razão; a busca da regra 15.

**Dois commits:**

```
feat(frontend): as telas para corrigir o cardápio — produto, grupo, opção e seção —, e o meio a meio da seção
```

com `frontend/`; e

```
docs: as emendas das ADRs 064, 067, 079, 093 e 094, o marco 2 com tela, e o razão
```

com `docs/`, **e `docs/rodadas/W-M/`**. Depois, `git push`, e a pipeline: `frontend` verde.

## §9 · A pilha local, depois do push

É a reconstrução única do `merchant` e do `catalog`: a `V10` e a `V11` rodam no banco local agora. **Siga o `como-subir-local.md`, §2.2 a §2.4**, só
para os dois: os jars no Windows, as imagens e a subida no WSL.

```bash
docker compose --profile marco2 build merchant-service catalog-service
docker compose --profile marco2 up -d --no-deps --force-recreate --wait --wait-timeout 300 merchant-service catalog-service
docker compose --profile marco2 exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d merchant_db -c "select version, success from flyway_schema_history order by installed_rank desc limit 2"'
```

- As duas saudáveis, e a consulta com a **11** e a **10**, as duas `t`.
- **Se uma migration falhar, pare e cole o log**, sem `docker compose down -v` e sem apagar volume: o banco tem as contas da N-2.
- O resultado entra no relatório que vai para o chat, e não num commit novo.
