# R-25 v1 — encerrar com um toque, o aceite automático na fatia 4, e a conta da mesa

**Só texto. Nenhum código, nenhuma migration, nenhum contêiner.** A `metodo-delivery-platform` vale: o `revisor-de-pacote` antes do
primeiro comando.

**A pasta `r25/`** tem este arquivo, o `aplica-r25.mjs` e as duas ADRs novas, 095 e 096.

**O que a rodada faz**, com as respostas do Rafael a quem escreveu o pacote, na conversa de 29/12/2026:

| Assunto | A resposta dele | Onde fica |
|---|---|---|
| Encerrar o pedido | um botão por forma de pagamento; o toque registra e encerra | ADR-095; PRD, H5.1; marco 4 |
| Os que ficaram abertos | uma lista só, e o painel avisa quando a loja fecha, sem impedir nada | ADR-095; PRD, H5.1; marco 4 |
| Aceite automático | opção da loja, **com a decisão na fatia 4** | emenda da ADR-086, com cinco perguntas; linha 158 do razão |
| Consumo no local | *"A loja também terá consumo no local para a loja que oferece esses três tipos de serviços: entrega, retirada e consumo no local"* | ADR-096; PRD, H4.6 e H5.4 |
| Até onde vai | **conta aberta da mesa**, com divisão e taxa de serviço | ADR-096, Decisão 2 |
| Quando | **antes da fatia 4** | ADR-096, Decisão 3 |

**São respostas dadas: não se perguntam de novo.** O que é da rodada, e não dele, está dito em cada ADR com *"da rodada"*.

**A N-2 está aberta.** Esta rodada aplica antes ou depois dela, **nunca com o registro dela pela metade**: o §0 confere. **Não toque na folha
que o Rafael está preenchendo.** O `marco-1.md` e o `marco-2.md` não mudam aqui.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A r25/
echo "== controles (têm de dar 1, 0 e 1):"
grep -c "^| S-13 " docs/rodadas/MEDIDAS.md
grep -c "H4.6" docs/PRD.md
grep -c "^| 157 " docs/dividas.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a **S-13** (`19eb529`) ou adiante. **Anote o hash curto**: é o `<commit-de-partida>` da §3.
- O `git status` mostra `r25/` e pastas de pacote que tenham sobrado. **Arquivo modificado é parada:** pode ser o registro da N-2 em andamento.
- O `razao.mjs`: **127 · 28 · 157**.

## §1 · As premissas

Medidas em 29/12/2026 num clone de `19eb529`.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas casam uma vez cada | medida: o script numa cópia limpa |
| P2 | O `order` e o `settlement` só têm a classe de aplicação | medida: `find` nos dois |
| P3 | A modalidade é chave de duas tabelas do `merchant`, `VARCHAR(16)`, sem `CHECK` | lida: a `V1`, linhas 47 a 68. `CONSUMO_NO_LOCAL` tem 16 letras |
| P4 | O pedido mínimo é cobrado a cada pedido, na T01 | lida: a ADR-028, §3, e o `pedido.md` §3. Por isso o consumo no local não tem mínimo |
| P5 | Nenhuma transição sai de `ENTREGUE` nem de `RETIRADO` | lida: o `pedido.md` §3 |
| P6 | O fechamento do marco 6 não soma o que não passou por entregador | lida: o PRD, H7.3, e o `liquidacao.md` §6 e §10 |
| P7 | O texto do §3º do art. 457 da CLT | lido no Planalto em 29/12/2026, na Lei 13.419/2017. **Os parágrafos seguintes: não confirmado se continuam valendo**, e a ADR-096 diz isso |

## §2 · As medições

```bash
find backend/services/order-service/src/main backend/services/settlement-service/src/main -name "*.java"
grep -n "modalidade  *VARCHAR" backend/services/merchant-service/src/main/resources/db/migration/V1__cria_estabelecimento.sql
grep -n "ADR-009\|ADR-024\|ADR-028\|ADR-086" docs/dividas.md | cut -c1-120
```

- Dois arquivos, as duas `*Application`; e duas linhas na `V1`.
- **O que as linhas do razão pedem:** a **142** espera o desenho do fechamento de caixa da loja, que esta rodada não desenha. As que citam a ADR-086 — a **119** e as
  da fatia 4 — esperam a fatia 4, que não começou. Nenhuma dispara.

## §3 · Os documentos

```bash
node r25/aplica-r25.mjs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat
grep -c "^| [1-4]\." docs/marcos/marco-3.md
```

O script diz `ok: 16 arquivos, 49 trocas; recorte 127 → 130; vindas 70 → 73; contam 154 → 159; numeradas 157 → 162`.

| Arquivo | O que muda |
|---|---|
| ADR-095 e ADR-096, e o índice | novas; noventa e três escritas |
| ADRs 009, 024, 028 e 086 | uma emenda em cada |
| `PRD.md` | **H4.6** e **H5.4**, novas; a H5.1 ganha dois critérios; a nota da H7.3; o perfil, o §7, o §10 e o glossário |
| `marco-3.md` | quatro critérios, 4.6a a 4.6d: de 15 linhas a **19**, e de 14 que contam a **18** |
| `pedido.md`, `estabelecimento.md`, `liquidacao.md` | o que está decidido e sem código, dito assim |
| `catalogo.md` | *"taxa de serviço"* sai dos exemplos de produto sem controle: agora ela é da conta |
| `CLAUDE.md` e `README.md` | a invariante 1 alcança a conta de mesa; o README, também os marcos 3 e 4 |
| `dividas.md` | as linhas 158 a 162 e as contas |

**A busca da regra 15**, depois do script:

```bash
grep -rIn -i "duas modalidades\|entrega ou retirada\|retirada ou ambas" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=n2-v2 --exclude-dir=r25 --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json | cut -c1-150
```

**Treze linhas, e todas ficam:**

- quatro em comentário ou teste do código, no `merchant` e no front: falam do que o código tem hoje, que são duas;
- a do PRD, H1.2, e a do `marco-1.md`, 1.2b: é o critério que o marco 1 entrega, e a N-2 o está andando. A H4.6 diz que se soma a ela;
- quatro no corpo da ADR-024, uma no da 009 e uma no da 023: corpo de ADR não se reescreve. A 024 e a 009 levam emenda; a frase da 023 continua verdadeira;
- a da ADR-096, no Contexto, conta como era.

- **O razão fica em 130 · 28 · 162.**

## §4 · O relatório e o commit

**O relatório**, que vira o `docs/rodadas/R-25/RELATORIO.md`: o §0; a §2; as trocas; a busca da regra 15; a resposta do `revisor-de-pacote`; o razão; **e a linha da
R-25 no `docs/rodadas/MEDIDAS.md`**, que também fecha o relato no chat.

**Um commit**, com `docs/`, o `CLAUDE.md` e o `README.md`:

```
docs: encerrar é um toque, e a loja serve no local com a conta da mesa — ADRs 095 e 096
```

Depois, `git push`.
