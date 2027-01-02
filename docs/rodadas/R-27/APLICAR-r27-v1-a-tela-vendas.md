# R-27 v1 — a tela Vendas: as cinco perguntas do lojista

**Só texto. Nenhum código, nenhuma migration, nenhum contêiner.** A `metodo-delivery-platform` vale: o `revisor-de-pacote` antes do
primeiro comando.

**A pasta `r27/`** tem este arquivo, o `aplica-r27.mjs` e a ADR-097.

**Por que existe:** o PRD, no §2.1, diz que o comerciante não sabe quanto vendeu e decide *"no escuro"*. A permissão de ver vendas existe, e nenhuma história cria a tela. **O
Rafael pediu a história em 02/01/2027.**

**As respostas dele, dadas a quem escreveu o pacote. Não se perguntam de novo:** a tela, as cinco perguntas e o marco 6, antes da primeira venda. **Uma delas mudou ao escrever, e
ele foi avisado:** *"Quais clientes sumiram"* virou **quantos**, sem nome nem telefone, e a lista espera o advogado (ADR-097, Decisão 4).

**Vem depois da R-26.** As duas não tocam nas mesmas frases, e o script aplica em qualquer ordem. Mas a R-26 confere números que esta muda.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A r27/
echo "== controles (têm de dar 1, 0 e 1):"
grep -c "^| R-26 " docs/rodadas/MEDIDAS.md
grep -c "H7.4" docs/PRD.md
grep -c "^| 162 " docs/dividas.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a R-26. **Anote o hash curto**: é o `<commit-de-partida>` da §3. O `git status` mostra `r27/` e pastas de pacote que tenham sobrado.
  **Arquivo modificado é parada.**
- **O primeiro controle em 0:** a R-26 não entrou. Diga ao Rafael antes de seguir.
- O `razao.mjs`: **130 · 28 · 162**. Se a maior linha já for outra, o script recusa.

## §1 · As premissas

Medidas em 02/01/2027 num clone de `6aaa868`, com a R-26 aplicada antes e depois.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas casam uma vez cada | medida: o script em duas cópias, antes e depois da R-26 |
| P2 | A `VER_VENDAS` não abre tela nem rota | medida: no `secoes.ts`, `secao: null`; no back, só o enum do `merchant` |
| P3 | O `catalog` guarda só a disponibilidade de agora | lida: o `Disponibilidade`, um estado, uma hora e um expediente |
| P4 | O `catalog` não guarda dado pessoal, por decisão | lida: a ADR-013, §1. Por isso a história não diz quem marcou |
| P5 | A ADR-002 recusou o banco de relatório | lida: *"um serviço novo que ninguém decidiu criar"* |
| P6 | O histórico do cliente depende de revisão jurídica | lida: a ADR-013 §2 e o `revisao-juridica.md`, 3.2 |
| P7 | O piloto começa no marco 6 | lida: a `pronto-para-vender.md`, §5, e a ADR-091 |

## §2 · As medições

```bash
grep -rn "VER_VENDAS" backend/services/*/src/main frontend/src --include=*.java --include=*.ts --include=*.tsx --exclude-dir=generated | cut -c1-130
grep -n "ADR-002\|ADR-013\|VER_VENDAS" docs/dividas.md | cut -c1-120
```

- Nenhuma rota e nenhuma tela: o enum, três javadocs, o rótulo do convite e a linha do menu, e testes.
- **Nenhum gatilho do razão dispara:** nenhuma linha espera a história de vendas. A **160** espera a rodada que desenhar o marco 6: esta
  acrescenta uma história a ele e não desenha o fechamento.

## §3 · Os documentos

```bash
node r27/aplica-r27.mjs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat
```

O script diz `ok: 11 arquivos, 23 trocas; recorte 130 → 131; vindas 73 → 74; contam 159 → 161; numeradas 162 → 164`.

| Arquivo | O que muda |
|---|---|
| ADR-097, e o índice | nova; noventa e quatro escritas |
| `PRD.md` | a **H7.4**, com seis critérios; o marco 6 no §10 |
| `README.md` | a coluna do marco 6 |
| ADR-025 | uma emenda: a tela Vendas é o quinto lugar que usa o dia operacional |
| `pedido.md` | o dia e a hora em que o pedido nasceu, para a fatia 4 |
| `legitimo-interesse.md` | a mesma pergunta da 3.2 |
| `estabelecimento.md` e `catalogo.md` | o que a permissão abre, e a história do que acabou: decidido, e sem código |
| `revisao-juridica.md` | uma pergunta a mais, na 3.2 |
| `dividas.md` | as linhas 163 e 164, e as contas |

- **O razão fica em 131 · 28 · 164.**
- **A busca da regra 15** é a primeira da §2: nenhuma frase do repositório diz que a tela existe nem que ela foi recusada.

## §4 · O relatório e o commit

**O relatório**, que vira o `docs/rodadas/R-27/RELATORIO.md`: o §0; a §2; as trocas; a resposta do `revisor-de-pacote`; o razão; **e a linha da R-27 no `docs/rodadas/MEDIDAS.md`**, que
também fecha o relato no chat.

**Um commit**, com `docs/` e o `README.md`:

```
docs: a tela Vendas responde cinco perguntas do lojista — ADR-097 e H7.4
```

Depois, `git push`.
