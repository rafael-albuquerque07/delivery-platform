# S-13 v1 — cada rodada deixa a sua linha de medidas

**Só texto. Nenhum código de produção, nenhum contêiner.** A `metodo-delivery-platform` vale: o `revisor-de-pacote` antes do primeiro comando.

**A pasta `s13/`** tem este arquivo, o `aplica-s13.mjs` e o modelo do `MEDIDAS.md`.

**O que a rodada faz:** cria o `docs/rodadas/MEDIDAS.md`, com uma linha por rodada e três medidas, e manda cada rodada escrever a sua. **O Rafael as pediu em 28/12/2026:**

1. **o pacote entrou como veio?** Mede quem escreve o pacote;
2. **quantas perguntas ao Rafael, e em quantas paradas?** Mede o tempo dele;
3. **que defeitos já estavam no `main`, sem registro, quando a rodada os achou, e quem os achou?** Mede os testes, os revisores e a pipeline.

**As oito rodadas da R-22 à W-M entram com as duas primeiras**, contadas pelo script nos relatórios delas. As paradas e os defeitos que tinham passado ficam `—`: reconstruir
seria adivinhar. A R-23, a R-24 e a N-2 entram também, se já tiverem relatório.

**Não depende da R-23, da R-24 nem da N-2**, e pode passar na frente de qualquer uma.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A s13/
echo "== controles (têm de dar 1, 0 e 1):"
ls docs/rodadas | grep -c "^W-M$"
ls docs/rodadas | grep -c "^MEDIDAS.md$"
grep -c "que o passo 12 manda guardar" .claude/agents/revisor-de-diff.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a **W-M** (`742eb21`) ou adiante. **Anote o hash curto**: é o `<commit-de-partida>` da §3.
- O `git status` mostra `s13/` e as pastas de pacote que houver na raiz. Nada modificado.
- O `razao.mjs`: **127 · 28 · 157**.

## §1 · As premissas

Medidas em 28/12/2026 num clone de `742eb21`.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas casam uma vez cada | medida: o script numa cópia limpa |
| P2 | Os oito relatórios têm a data, a versão e a tabela de perguntas na forma do `docs/rodadas/README.md` | medida: as oito linhas saíram, e as contas de perguntas foram conferidas contra cada relatório |
| P3 | `docs/rodadas/` está fora das duas contas do razão | lida: `docs/rodadas/README.md` e `scripts/razao.mjs` |

## §2 · As medições

```bash
for r in R-22 E-11 W-L E-12 E-13 E-14 E-15 W-M; do echo "$r $(ls docs/rodadas/$r | grep -c '^maos-')"; done
grep -n "ADR-084\|aplicar-rodada" docs/dividas.md | cut -c1-120
```

- Um, dois, três, dois, três, um, **zero** e dois. **Só a E-15 entrou como veio.**
- Nenhuma linha do razão espera por esta mudança: as que citam a ADR-084 falam do cabeçalho e de menção que nega gatilho.

## §3 · O texto

```bash
node s13/aplica-s13.mjs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat
cat docs/rodadas/MEDIDAS.md
```

O script diz `ok: 7 arquivos, 8 trocas, 1 deles novo; 8 linhas de medidas` — dez, com a R-23 e a R-24 —, e imprime as linhas.

| Arquivo | O que muda |
|---|---|
| `docs/rodadas/MEDIDAS.md` | **novo**: como se conta, como se lê, e as linhas |
| `aplicar-rodada.md`, o passo 12 e *"O relatório"* | cada rodada escreve a sua linha, e ela fecha o relatório do chat |
| `revisor-de-diff.md`, o item 1 | a linha não é mudança fora do pacote |
| `docs/rodadas/README.md` | aponta para o `MEDIDAS.md` |
| ADR-084, e o índice | a emenda |
| `dividas.md` | só o cabeçalho |

**O razão fica em 127 · 28 · 157.**

## §4 · A primeira linha, o relatório e o commit

**Acrescente a linha da própria S-13** no fim da tabela, já com as três medidas, contadas como o arquivo manda.

**O relatório**, que vira o `docs/rodadas/S-13/RELATORIO.md`: o §0; a §2; as trocas; a resposta do `revisor-de-pacote`; o razão; **e, por último, a linha da S-13**.

**Um commit:**

```
docs: cada rodada deixa a sua linha de medidas — a emenda da ADR-084 e o MEDIDAS.md
```

com `docs/` e `.claude/`. Depois, `git push`.
