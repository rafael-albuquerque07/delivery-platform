# R-24 v1 — o critério do meio a meio se divide entre os marcos 2 e 3

**Só texto. Nenhum código, nenhuma migration, nenhum contêiner.** A `metodo-delivery-platform` vale: o `revisor-de-pacote` antes do
primeiro comando.

**A pasta `r24/`** tem este arquivo e o `aplica-r24.mjs`.

**O que a rodada faz:** o critério 3.1i, do marco 2, pedia também montar a pizza numa tela, que só nasce no marco 3. Com o marco 3 à espera do 1 e do 2,
decisão do Rafael de 13/12/2026, um travava o outro. **O Rafael autorizou a divisão em 28/12/2026**, com as palavras *"Pode fazer essa divisão"*:

- **3.1i, no marco 2:** configurar — ligar na seção, escolher a regra de preço, tirar um sabor da mistura e ver quais combinam;
- **3.1j, a partir do marco 3:** montar a pizza de dois sabores num item só, com a regra à vista de quem compra.

**Esta rodada pode passar na frente da N-2, que está aberta, e tem de entrar antes do registro dela.** Uma frase do pacote da N-2 deixa de valer: a do §5, item 2,
*"O 3.1i fica em parte mesmo com "sim""*. Com a divisão, **"sim" na folha é exercido inteiro**. A folha não muda: ela já pede só a configuração.
**Não toque na folha que o Rafael está preenchendo.**

**Não depende da R-23:** as duas aplicam em qualquer ordem.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A r24/
echo "== controles (têm de dar 1, 0 e 0):"
grep -c "^| 3.1i .*só a configuração" docs/marcos/marco-2.md
grep -c "^| 3.1j " docs/marcos/marco-3.md
grep -c "(N-2)" docs/operacao/passagem-humana.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a **W-M** (`742eb21`) ou adiante. **Anote o hash curto**: é o `<commit-de-partida>` da §3.
- O `git status` mostra `r24/` e as sobras que houver: `n2-v2/`, `n2/`, `e13/`, `wm/`, `r23/`. Nada modificado.
- **O terceiro controle dá 1 se a N-2 já foi registrada: pare**, porque o Estado do marco 2 já é outro. O `razao.mjs`: **127 · 28 · 157**.

## §1 · As premissas

Medidas em 28/12/2026 num clone de `742eb21`.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas casam uma vez cada | medida: o script em duas cópias limpas, antes e depois da R-23 |
| P2 | O precedente da divisão existe | lida: a **1.3b** está anotada no `marco-1.md` e conta no `marco-3.md`; o PRD, no §10, manda a anotação *"Entra a partir do marco N"* |
| P3 | Os testes citados provam a configuração | lida: o `MeioAMeioIT`, 2, 3 e 8, e o `MeioAMeioDaSecao.test.tsx`, 2, 3, 5 e 6 |
| P4 | O preço de dois sabores num item já tem prova no servidor | lida: o `MeioAMeioIT`, 1 e 2, pela cotação |

## §2 · As medições

```bash
grep -rIn "3\.1i\|num item só" . --include=*.md --include=*.java --include=*.tsx --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=n2-v2 --exclude-dir=n2 --exclude-dir=e13 --exclude-dir=wm --exclude-dir=r23 --exclude-dir=r24 | cut -c1-150
grep -n "marco-2.md\|marco-3.md\|ADR-094" docs/dividas.md | cut -c1-120
```

- **Sete linhas:** o `PRD.md`, o Estado e a linha 3.1i do `marco-2.md`, os cabeçalhos das ADRs 093 e 094, e os javadocs do `MeioAMeioIT` e do `MeioAMeio.juntar`. **As
  quatro últimas ficam:** o critério 3.1i continua existindo, o que elas dizem dele continua verdadeiro, e a do `juntar` só fala da conta.
- **O que as linhas do razão pedem:** a **27**, a **156** e a **157** citam a ADR-094 e não mudam.

## §3 · Os documentos

```bash
node r24/aplica-r24.mjs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat
grep -c "^| [123]\." docs/marcos/marco-2.md
grep -c "^| [1-4]\." docs/marcos/marco-3.md
```

O script diz `ok: 6 arquivos, 12 trocas; nenhuma linha no razão`.

| Arquivo | O que muda |
|---|---|
| `PRD.md`, H3.1 | um critério vira dois; o segundo, com *"Entra a partir do marco 3"* |
| `marco-2.md` | a **3.1i** só com a configuração, com teste inteiro; a **3.1j** anotada, fora da conta; o Estado |
| `marco-3.md` | a **3.1j**, com a cotação de dois sabores como peça; o cabeçalho e o Estado |
| ADR-094, e o índice | a emenda com a decisão |
| `dividas.md` | só o cabeçalho |

- **As linhas das tabelas:** **14** no `marco-2.md` e **15** no `marco-3.md`. **Continuam 10 critérios contando no marco 2**; no marco 3, vão de 13 a **14**.
- **O razão fica em 127 · 28 · 157.**

## §4 · O relatório e o commit

**O relatório**, que vira o `docs/rodadas/R-24/RELATORIO.md`: o §0; a §2; as trocas; a resposta do `revisor-de-pacote`; o razão.

**Um commit**, com `docs/`:

```
docs: o critério do meio a meio se divide — configurar no marco 2, montar a pizza no marco 3
```

Depois, `git push`.
