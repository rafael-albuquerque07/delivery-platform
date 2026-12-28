# E-15 v1 — o teste da borda esgotada só no outro sabor

⚠ **Rodada de um teste só, no `catalog`.** Nenhum código de produção muda, nem documento, além do relatório. A `metodo-delivery-platform` vale: o
`revisor-de-pacote` antes do primeiro comando, o `revisor-de-diff` antes do commit.

⚠ **Vem depois da E-14 e antes da W-M.**

**A pasta `e15/`** tem este arquivo e o `aplica-e15.mjs`.

**O que a rodada faz:** protege a regra que o Rafael confirmou em 28/12/2026, e que o relatório da E-14 lista em *"Sem teste, lido no
código"*: **a borda esgotada só no outro sabor não muda o valor.** Com o Catupiry a 8 na Calabresa e a 10, esgotado, no Atum, a borda dita na
Calabresa é vendida, e a pizza custa 80. O pedido de acrescentar o teste é dele.

**O que ela não faz:** os outros três casos daquela lista continuam sem teste.

**O critério:** o 3.1i continua em parte. A linha dele no `marco-2.md` não muda.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A e15/
echo "== controles (têm de dar 1 e 0):"
grep -c "void borda_pelo_maior_preco" backend/services/catalog-service/src/test/java/com/deliveryplatform/catalog/unit/MeioAMeioTest.java
grep -c "OpcoesIndisponiveis" backend/services/catalog-service/src/test/java/com/deliveryplatform/catalog/unit/MeioAMeioTest.java
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a **E-14** (`11a9bbd`). O `git status` mostra só `e15/`, `n2/` e, se o Windows ainda a segura, `e13/`.
- O `razao.mjs`: **127 · 28 · 157**, e não muda. Nenhum workflow vermelho.

## §1 · As premissas

Medidas em 28/12/2026 num clone de `11a9bbd`. **O clone não alcança o Gradle.**

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | Os três trechos casam uma vez cada | medida: o script numa cópia limpa |
| P2 | O teste passa com o código de hoje | medida: `MeioAMeioTest` e `CorrecaoDoProdutoTest`, 26 verdes, com `javac` 21 e dublês do JUnit e do AssertJ |
| P3 | O teste prova a regra | medida: a mutação da §2 derruba este, e só este |
| P4 | `esgotadoIndeterminado(null, null)` é estado válido | lida: `Disponibilidade` recusa o carimbo pela metade, e não a falta dele |

## §2 · O teste, e a mutação no lugar do vermelho

**O teste nasce verde**, porque o código já faz isso desde a E-14. Quem prova que ele vale é a mutação.

```bash
node e15/aplica-e15.mjs
cd backend
./gradlew.bat :services:catalog-service:test --tests "*MeioAMeioTest"
cd ..
```

O script diz `ok: 1 teste novo e 2 imports em 1 arquivo`. **A previsão: 16 casos, todos verdes.**

**A mutação**, com o arquivo copiado para `_to_delete/` antes, e restaurado da cópia depois, com `diff` vazio:

| # | Onde | A troca | O que cai, e só isso |
|---|---|---|---|
| M1 | `MeioAMeio.adicionaisDe` | `.ifPresent(dele ->` vira `.filter(Opcao::disponivel).ifPresent(dele ->` | `borda_esgotada_so_no_outro`: espera 80, e vem 78 |

Depois de restaurar, a suíte inteira:

```bash
cd backend
./gradlew.bat :services:catalog-service:test
cd ..
git status --short
```

**A previsão: 474 testes, todos verdes**, e só o `MeioAMeioTest.java` mudado.

## §3 · O relatório e o commit

**O relatório**, que vira o `docs/rodadas/E-15/RELATORIO.md`: o §0; os testes, antes e depois; a mutação, prevista e obtida; as respostas dos dois
revisores; o razão.

**Um commit**, com o `MeioAMeioTest.java` e `docs/rodadas/E-15/`:

```
test(catalog): no meio a meio, a borda esgotada só no outro sabor é vendida pelo mesmo valor
```

Depois, `git push`, e a pipeline: `catalog-service` verde. **Nenhum contêiner se reconstrói aqui.**
