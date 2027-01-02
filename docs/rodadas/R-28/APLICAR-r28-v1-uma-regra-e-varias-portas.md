# R-28 v1 — uma regra por trás, e várias portas: MCP, API, webhook e integração própria

**Só texto. Nenhum código, nenhuma migration, nenhum contêiner.** A `metodo-delivery-platform` vale: o `revisor-de-pacote` antes do
primeiro comando.

**A pasta `r28/`** tem este arquivo, o `aplica-r28.mjs` e a ADR-098.

**Por que existe:** o Rafael perguntou se um conector MCP cobriria o que o projeto já tem, e se serviria só a assistentes. **Em 02/01/2027 ele pediu a rodada, com as palavras** *"para que
atenda MCP, API, Webhook e integrações próprias também"*.

**O que ela decide:** as quatro portas chamam a mesma regra, com a mesma permissão, e nenhuma se constrói agora. As cinco regras foram propostas a ele antes do pedido. **Não se perguntam de
novo.**

**Vem depois da R-26 e da R-27, e o script recusa antes da R-27.** Pode entrar com a N-2 aberta: não toca nas tabelas dos marcos, no `passagem-humana.md` nem na folha do Rafael. **Só não aplique
com o registro da N-2 pela metade.**

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A r28/
echo "== controles (têm de dar 1, 1 e 0):"
grep -c "^| R-27 " docs/rodadas/MEDIDAS.md
grep -c "^| 164 " docs/dividas.md
grep -c "^| 098 " docs/architecture/decisions/README.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a R-27. **Anote o hash curto**: é o `<commit-de-partida>` da §3. O `git status` mostra `r28/` e pastas de pacote que tenham sobrado, a `n2-v2/` entre
  elas. **Arquivo modificado é parada.**
- **O primeiro controle em 0 é parada:** a R-27 não entrou.
- O `razao.mjs`: **131 · 28 · 164**.

## §1 · As premissas

Medidas em 02/01/2027 num clone de `6aaa868`, com a R-26 e a R-27 aplicadas antes.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas casam uma vez cada | medida: o script depois das outras duas |
| P2 | Não há porta para terceiros | medida: nenhum `mcp` em código; as rotas são as do painel e as `/internal/` |
| P3 | A ADR-085 espera o primeiro comerciante que pedir | lida: o último gatilho dela; razão, linha 128. **Continua valendo** |
| P4 | Um serviço encaminha ao outro o token que recebeu | lida: a ADR-045, Decisão |
| P5 | O MCP proíbe encaminhar o token | lida na especificação de 28/07/2026, na página de segurança da autorização |
| P6 | As integrações próprias já têm marco | lida: a impressora na ADR-086, emenda de 12/12/2026; o Pix no `pagamento.md`; o WhatsApp na ADR-075; a nota na ADR-091 |

## §2 · As medições

```bash
grep -rln "modelcontextprotocol" backend frontend/src --include=*.java --include=*.ts --include=*.tsx --include=*.kts; echo "mcp no codigo=$?"
grep -rn "Mapping(\"/internal" backend/services/*/src/main --include=*.java | cut -c1-130
grep -n "^| 118 \|^| 121 \|^| 128 \|^| 48 " docs/dividas.md | cut -c1-110
```

- O primeiro dá `1`: nada achado. O segundo mostra as rotas internas, que são a forma da peça.
- **Nenhum gatilho do razão dispara.** A **128** espera um comerciante, e quem pediu foi o Rafael. A **48**, a **118** e a **121** esperam a rota interna sem portador, o segredo por loja e o ambiente exposto. A ADR-098
  cita as duas últimas.

## §3 · Os documentos

```bash
node r28/aplica-r28.mjs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat
```

O script diz `ok: 7 arquivos, 18 trocas; recorte 131 → 132; vindas 74 → 75; contam 161 → 162; numeradas 164 → 165`.

| Arquivo | O que muda |
|---|---|
| ADR-098, e o índice | nova; noventa e cinco escritas |
| ADR-085 | uma emenda: o gatilho continua, e o fim do marco 6 o acompanha |
| `PRD.md`, §12 | um requisito: uma regra, várias portas |
| a proposta dos agentes, §1 e §3 | apontam as duas linhas do razão e a ADR-098 |
| a proposta `o-lancamento-os-vales…`, §5 e §6 | a API para sistema de gestão volta à mesa no fim do marco 6 |
| `dividas.md` | a linha 165, e as contas |

- **O razão fica em 132 · 28 · 165.**

**A busca da regra 15:**

```bash
grep -rIn -i "API pública\|webhooks de saída\|vira plataforma" docs CLAUDE.md README.md --include=*.md --exclude-dir=rodadas | cut -c1-150
```

Seis linhas: a ADR-085, no gatilho; três da ADR-098; a proposta dos agentes, §1; e a linha 128 do razão. **Todas ficam:** nenhuma diz que a porta é proibida, nem que espera só o comerciante, depois da emenda.

## §4 · O relatório e o commit

**O relatório**, que vira o `docs/rodadas/R-28/RELATORIO.md`: o §0; a §2; as trocas; a busca da regra 15; a resposta do `revisor-de-pacote`; o razão; **e a linha da R-28 no
`docs/rodadas/MEDIDAS.md`**, que também fecha o relato no chat.

**Um commit**, com `docs/`:

```
docs: uma regra e várias portas — MCP, API, webhook e integração própria, ADR-098
```

Depois, `git push`.
