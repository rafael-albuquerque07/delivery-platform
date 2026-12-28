# R-23 v1 — o cartão online cai na conta do lojista

**Só texto. Nenhum código, nenhuma migration, nenhum contêiner.** A `metodo-delivery-platform` vale: o `revisor-de-pacote` antes do
primeiro comando.

⚠ **Vem depois da W-M.** Ela reescreve a pergunta 5 da proposta fiscal, e esta rodada acrescenta o cartão ao texto dela. Sem a W-M, o script
para sem escrever nada.

**A pasta `r23/`** tem este arquivo e o `aplica-r23.mjs`.

**O que a rodada faz:** registra a decisão do Rafael, de 28/12/2026. A pergunta foi se *"o cartão segue a mesma regra do Pix, caindo sempre na
conta do comerciante"*, e a resposta foi *"sim"*. A Decisão 4 da ADR-091 falava só do Pix, e quatro lugares ainda diziam que a plataforma
custodia o cartão e o Pix online: a ADR-030, a ADR-030 resumida no `CLAUDE.md`, e dois trechos do `pagamento.md` §5.

**O que ela não decide:** o provedor; se o sistema pode comandar o estorno; e a maquininha integrada por API. As duas primeiras são do
marco 8, e a segunda espera a leitura do art. 22 por um advogado.

**O critério:** nenhum. Nada aqui é construído.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A r23/
echo "== controles (têm de dar 1, 1 e 0):"
grep -c "e o marco 8, para o pagamento online." docs/propostas/emissao-fiscal-onde-mora-o-certificado.md
grep -c "Dinheiro que a plataforma custodiou" docs/dominio/pagamento.md
grep -c "R-23" docs/architecture/decisions/README.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a **W-M**. **Anote o hash curto**: é o `<commit-de-partida>` da §3.
- O `git status` mostra só `r23/`, `n2/` e, se o Windows ainda as segura, `e13/` e `wm/`.
- **O primeiro controle dá 0 se a W-M não entrou: pare.** O `razao.mjs`: **127 · 28 · 157**. Nenhum workflow vermelho.

## §1 · As premissas

Medidas em 28/12/2026 num clone de `7f064c4` com a W-M aplicada por cima.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas casam uma vez cada | medida: o script numa cópia limpa |
| P2 | Nada foi construído sobre a custódia | medida: o `payment-service` tem um arquivo Java, a classe de aplicação (razão, linha 90). A §2 reconfere |
| P3 | A decisão de 27/12 sobre o Pix está na ADR-091, Decisão 4 | lida: *"o Pix cai na conta do lojista, e a plataforma só registra"* |

## §2 · As medições

```bash
find backend/services/payment-service/src/main -name "*.java"
grep -rIn -i "custodiou\|custodia\b\|Custodiado" CLAUDE.md README.md contracts docs --include=*.md --exclude-dir=rodadas | cut -c1-170
grep -n "ADR-091\|ADR-030\|pagamento.md" docs/dividas.md | cut -c1-140
```

- **Um** arquivo Java. Se houver outro, pare: a P2 caiu.
- A segunda lista é o que a §3 trata. **O que fica, e por quê:** a P1 do PRD, e quem a repete — `README.md`, `CLAUDE.md`:8 e :131, `premissas-do-front.md`,
  `revisao-juridica.md`, a proposta fiscal, as ADRs 010 e 021, `pagamento.md`:11 e `pedido.md`:358 —, porque *"na maioria das transações"*
  continua verdadeira; o corpo da ADR-030, que a emenda corrige; a ADR-009:10, que conta a versão antiga dela; o `responsavelCustodia` da ADR-009
  e do `pedido.md`:309, que a emenda da ADR-091 trata; e a `custodia` do `entrega.md`, que é do entregador.
- **O que as linhas do razão pedem:** a **151** abre a leitura do art. 22 com a loja do piloto, e agora ela alcança o cartão; a condição não muda.
  A **129**, a **130** e a **134** continuam de pé.

## §3 · Os documentos

```bash
node r23/aplica-r23.mjs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat
grep -rIn "plataforma custodiou\|comandado daqui | o\|O Pix cai na conta" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=e13 --exclude-dir=wm --exclude-dir=r23 --exclude-dir=n2 --exclude-dir=dist --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json | cut -c1-200
```

O script diz `ok: 9 arquivos, 16 trocas; nenhuma linha no razão`.

| Arquivo | O que muda |
|---|---|
| ADR-091, e o índice | a emenda com a decisão: crédito e débito online na conta do lojista, e a plataforma só registra até a leitura do art. 22 |
| ADR-030, e o índice | a emenda: nenhum dos quatro caminhos é de dinheiro custodiado, e o que o estorno espera |
| `pagamento.md` §5, §6 e o fim; `pedido.md` | a tabela dos dois dinheiros, a citação, e as frases que davam o estorno como certo |
| `CLAUDE.md` | a armadilha da devolução |
| `emissao-fiscal-onde-mora-o-certificado.md` | a pergunta 5 ao advogado ganha o cartão |
| `pronto-para-vender.md` | *"o Pix e o cartão caem na conta do lojista"* |
| `dividas.md` | só o cabeçalho |

- **O razão fica em 127 · 28 · 157.**
- **A busca da regra 15 dá uma linha, e ela fica:** a emenda nova da ADR-030, em *"a plataforma custodiou"*.

## §4 · O relatório e o commit

**O relatório**, que vira o `docs/rodadas/R-23/RELATORIO.md`: o §0; a §2; as trocas; a resposta do `revisor-de-pacote`; o razão; a busca da regra 15.

**Um commit**, com `docs/`, `CLAUDE.md` e `docs/rodadas/R-23/`:

```
docs: o cartão online cai na conta do lojista, como o Pix — as emendas das ADRs 030 e 091
```

Depois, `git push`.
