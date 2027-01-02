# R-29 v1 — a maquininha em duas etapas: registrada à mão, e depois ligada ao sistema

**Só texto. Nenhum código, nenhuma migration, nenhum contêiner.** A `metodo-delivery-platform` vale: o `revisor-de-pacote` antes do
primeiro comando.

**A pasta `r29/`** tem este arquivo, o `aplica-r29.mjs` e a ADR-099.

**Por que existe:** a R-28 tirou a maquininha das integrações próprias, porque nenhum marco tratava da ligação dela com o sistema. **O Rafael pediu em 02/01/2027:** *"faça uma rodada para tratar da maquininha sendo a r29"*.

**As respostas dele, no mesmo dia, escolhidas entre opções na conversa com quem escreveu o pacote. Não se perguntam de novo:**

| Pergunta | A opção que ele escolheu, com as palavras dela |
|---|---|
| Como a maquininha entra? | *"À mão agora, integrada no marco 8"*, com a descrição *"O marco 4 não atrasa e funciona com qualquer maquininha. […] Não segura a primeira venda."* |
| Um botão de cartão, ou separado? | *"Débito · Crédito · Vale"*. As outras opções eram *"Débito · Crédito"*, com o vale misturado, e *"Cartão, um botão só"* |
| Qual maquininha primeiro? | *"A que a loja do piloto usar"* |

**O que é da rodada, e não dele:** a Decisão 4, o detalhe das outras três, e o que a ADR diz que não decide. Está dito nela.

**Pode entrar com a N-2 aberta:** não toca nas tabelas dos marcos 1 e 2, no `passagem-humana.md` nem na folha do Rafael. **Só não aplique com o registro da N-2 pela metade.**

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A r29/
echo "== controles (têm de dar 1, 1 e 0):"
grep -c "^| R-28 " docs/rodadas/MEDIDAS.md
grep -c "^| 165 " docs/dividas.md
grep -c "^| 099 " docs/architecture/decisions/README.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a R-28 (`6e1905c`) ou adiante. **Anote o hash curto**: é o `<commit-de-partida>` da §3. O `git status` mostra `r29/` e pastas de pacote que tenham
  sobrado, a `n2-v2/` entre elas. **Arquivo modificado é parada.**
- O `razao.mjs`: **132 · 28 · 165**.

## §1 · As premissas

Medidas em 02/01/2027 num clone de `6e1905c`.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas casam uma vez cada | medida: o script numa cópia limpa |
| P2 | O método de pagamento em código é `DINHEIRO`, `CARTAO` e `PIX`, no `merchant` | lida: o `MetodoPagamento`. **Também no contrato do `merchant` e no front** (`listasDaLoja.ts`), achado do revisor. **Esta rodada não o muda:** a ADR-099 marca a rodada que muda |
| P3 | `DEBITO`, `CREDITO` e `VALE` cabem na coluna | lida: `VARCHAR(16)`, na `V1` |
| P4 | A proposta dos vales deixou a questão para a fatia 4 | lida: a `o-lancamento-os-vales…`, §3; razão, linha 141. **O Rafael a respondeu antes**, e as outras duas questões da linha ficam |
| P5 | O `payment` é quem fala com o provedor | lida: a ADR-023 |
| P6 | O que a Sefaz-PE diz do cartão | lido no documento dela, item 1.6, em 02/01/2027. **A capa e a tabela de alterações do documento não batem na data**, e a ADR diz isso |
| P7 | O que se sabe dos provedores | lido nas páginas do Mercado Pago e da Stone, na mesma data. O aviso do Mercado Pago está na página dele de notificações, relida ao aplicar. **Não achado:** o custo, e o que o aviso da Stone traz |

## §2 · As medições

```bash
find backend/services/payment-service/src/main -name "*.java"
grep -n "CARTAO" backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant/domain/model/MetodoPagamento.java
grep -n "^| 118 \|^| 141 \|^| 151 \|^| 159 \|^| 160 " docs/dividas.md | cut -c1-110
```

- Um arquivo no `payment`, a `*Application`; e o valor no enum.
- **Nenhum gatilho do razão dispara.** A **141** perde uma das três questões, e continua esperando a fatia 4. As outras a ADR só cita.

## §3 · Os documentos

```bash
node r29/aplica-r29.mjs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat
```

O script diz `ok: 14 arquivos, 35 trocas; recorte 132 → 133; vindas 75 → 76; contam 162 → 163; numeradas 165 → 166`.

| Arquivo | O que muda |
|---|---|
| ADR-099, e o índice | nova; noventa e seis escritas |
| ADRs 009, 091, 095 e 098 | uma emenda em cada |
| `PRD.md` | a **H5.5**, no marco 4, e a **H5.6**, no marco 8; a H5.1; o §10 |
| `README.md` | o marco 8 |
| `pedido.md`, `estabelecimento.md`, `liquidacao.md`, `pagamento.md` | o que está decidido e sem código, dito assim |
| a proposta dos vales, §3 | a nota de que a questão foi respondida |
| `dividas.md` | a linha 141, a linha 166, e as contas |

- **O razão fica em 133 · 28 · 166.**

**A busca da regra 15:**

```bash
grep -rIn "CARTAO" docs CLAUDE.md contracts --include=*.md --exclude-dir=rodadas | cut -c1-140
```

**Ficam, com o motivo:** as árvores e as fórmulas do `pedido.md`, do `estabelecimento.md` e do `liquidacao.md`, porque dizem o que vale hoje, e cada documento ganha a nota do que muda; o corpo da
ADR-009, com a emenda; e a proposta dos vales, com a nota no alto da seção. O contrato e o código continuam com `CARTAO`.

## §4 · O relatório e o commit

**O relatório**, que vira o `docs/rodadas/R-29/RELATORIO.md`: o §0; a §2; as trocas; a busca da regra 15; a resposta do `revisor-de-pacote`; o razão; **e a linha da R-29 no
`docs/rodadas/MEDIDAS.md`**, que também fecha o relato no chat.

**Um commit**, com `docs/` e o `README.md`:

```
docs: a maquininha em duas etapas — à mão no marco 4, ligada no marco 8, ADR-099
```

Depois, `git push`.
