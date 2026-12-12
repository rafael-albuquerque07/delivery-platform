# P-7 — a impressão: a comanda da cozinha e a via do entregador

**A v2 era a v1 com a S-8 aplicada antes** (regras 17 e 18 do `escrever-rodada.md`): as três buscas da §2 e da regra 15 passam a um padrão só, com `--exclude-dir=rodadas`; a P2 aponta a busca em vez de repeti-la. *Medido no clone: a única diferença é o pacote da M3-2 guardado, que a busca antiga contaria*. *Nenhuma decisão mudou.*

**A v3 é a v2 com o que a R-17 v2 ensinou**, sem nenhuma decisão nova: o commit conta seis arquivos **fora** de `docs/rodadas/P-7/`, que o passo 12 põe no mesmo commit; e o §0 confere a versão e lembra que a M3-3 vem antes. ⚠ **A pasta `p7/` tem de ter este arquivo, `APLICAR-p7-v3-a-impressao-da-comanda-e-da-via-do-entregador.md`, e nenhum outro `APLICAR-`**: se a v2 também estiver lá, pare.

**Na P-6, o critério 4.1d — *"Impressão ou exibição do pedido para a produção"* — ficou com
"exibir numa tela própria".** Em 20/11 o Rafael decidiu acrescentar a impressão do cupom não fiscal.
**A tela fica, e a impressão vem junto:**

| | A decisão do Rafael |
|---|---|
| **O que se imprime** | a **comanda da cozinha** e a **via do entregador**. A via do cliente fica fora |
| **Como** | **os dois caminhos**: a janela de impressão do navegador, na fatia 6, e a térmica Bluetooth pelo Chrome do Android, numa fatia 6b |
| **Quando** | por um **botão no pedido**. Nada sai sozinho |
| **Em que marco** | o **3**: a impressão entra na fatia 6, junto da tela da produção |
| **O número do pedido** | **reinicia a cada dia operacional**. Fecha a pendência do `pedido.md` §9 e da ADR-025, que a fatia 4 teria de decidir de qualquer jeito |

**Uma linha é minha, e não do Rafael:** as duas vias trazem *"NÃO É DOCUMENTO FISCAL"*. A via do
entregador chega à porta do consumidor, e o produto só emite documento fiscal no marco 8. *Não é
orientação fiscal: é a precaução mais barata até o contador dizer o que vale. O Rafael pode tirá-la
antes de aplicar.*

⚠ **Texto. Nenhum código.** ⚠ **A `metodo-delivery-platform` vale** — o revisor roda antes do
primeiro comando.

⚠ **Esta rodada vem DEPOIS da M3-2.** As duas mexem na ADR-086, no `README.md` das decisões e na
linha 4.1d do `docs/marcos/marco-3.md`. **Com a R-17 não há conflito**, mas vale uma rodada de cada
vez.

---

## §0 · Antes de tudo

```bash
git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A p7/
ls p7/APLICAR-*.md
echo "== controle da S-8 (tem de dar 1):"; grep -c "^17\. " .claude/skills/metodo-delivery-platform/escrever-rodada.md
echo "== controle (tem de achar, é da M3-2):"
grep -c "ADR-088" docs/architecture/decisions/README.md
grep -c "Verificável" docs/PRD.md
```

- O `ls p7/APLICAR-*.md` mostra **só** o arquivo da v3.
- O controle da M3-2 tem de dar **`1` ou mais**. **Se der `0`, pare.** A M3-3 vem antes desta: as duas
  mexem na linha da ADR-086 do índice, e a desta rodada é à mão.
- `Verificável` tem de dar **`13`**. Depois desta rodada, dá `14`.
- O `git status` só pode mostrar `p7/`, ou `r17/` se a R-17 ainda estiver na fila.

---

## §1 · As premissas

**Medidas num clone de `b275220`.** O script da §3.1 foi rodado nesse clone: 3 arquivos, 5
trocas, e o razão não se moveu (recorte e segunda passada iguais).

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | O sub-item da 4.1d é o da P-6, palavra por palavra | `PRD.md`:181 no clone — o script para se não achar |
| P2 | Nenhum documento fala em imprimir o pedido, além do critério e do sub-item | a primeira busca da §2 em `docs`, `contracts` e `CLAUDE.md`: só sentidos sem relação (o caderno do §2 do PRD, o `date` que imprime, a "comanda" como palavra da ADR-035), e o *"reimprimível"* da ADR-018, que **apoia** a decisão — o nome congelado é o que a comanda imprime — **conferir** §2 |
| P3 | O pedido tem o que as vias imprimem: `numeroSequencialNaLoja`; `cliente` com nome e telefone; `entrega` com `enderecoTextual` e `nomeAreaSnapshot`; `pagamento` com `metodoDeclarado` e `trocoPara`; `valores.total`; os itens congelados com as opções | `pedido.md`:25–34 |
| P4 | Não há campo de observação livre no pedido: remoção é grupo de opções com acréscimo zero, e a comanda a imprime como opção | `catalogo.md` §4 |
| P5 | A numeração é pendência em dois lugares: `pedido.md` §9 e a última seção da ADR-025 | `pedido.md`:417–420 e ADR-025:263–267 |
| P6 | A fatia 5 da ADR-086 diz *"a exibição para a produção"* e a 6, *"As telas"* | ADR-086:54–57 |

---

## §2 · As medições

```bash
grep -rn -i "imprim\|impress\|comanda\|bluetooth\|ESC/POS" docs --exclude-dir=rodadas CLAUDE.md contracts --include=*.md | cut -c1-180
grep -rn -i "numeração\|numeroSequencial\|reinicia" docs --exclude-dir=rodadas --include=*.md | cut -c1-180
sed -n 25,34p docs/dominio/pedido.md
grep -n "^| 4.1d " docs/marcos/marco-3.md | cut -c1-300
grep -n "^5\. \|^6\. \|^7\. " docs/architecture/decisions/ADR-086-*.md | cut -c1-160
grep -n "^| 025 \|^| 086 " docs/architecture/decisions/README.md | cut -c1-260
```

- Classifique cada linha da primeira busca: **fala de imprimir o pedido** ou **sentido sem
  relação**. Do primeiro tipo, só pode haver o critério da 4.1d e o sub-item dele, em `PRD.md` e em
  `marco-3.md`, e as menções da própria R-17, se ela já estiver aplicada. **Outra: pare e diga.**
- Da segunda busca: só o `pedido.md` (o campo e a pendência) e a ADR-025 (a tabela da linha 39 e a
  pendência). A linha 39 da ADR-025 diz *"se ela reiniciar"*: é corpo de ADR e **fica**, porque a
  emenda responde.

---

## §3 · O que se escreve

### §3.1 · O PRD, o `pedido.md` e a ADR-025 — pelo script

```bash
node p7/aplica-p7.js "$(date +%d/%m/%Y)"
git diff --stat
```

**Leia o script antes de rodar.** Cinco trocas, cada uma tem de casar uma vez só, ou nada é
escrito:

| Arquivo | O que muda |
|---|---|
| `PRD.md` | **um segundo sub-item `Verificável`** na 4.1d, depois do da P-6 — o da tela fica como está |
| `pedido.md` | um parágrafo depois do de `origem`: o número reinicia a cada dia operacional; e o item da numeração **sai do §9**, porque deixou de ser o que o documento não decide |
| ADR-025 | a linha de status ganha a emenda; a emenda entra ao fim, fechando a pendência |

⚠ **O texto do critério 4.1d não muda** — a P-6 fixou que os sub-itens entram embaixo e o texto
fica. ⚠ **Se o script parar**, cole o erro e pare.

### §3.2 · A ADR-086 — à mão, porque a M3-2 mexeu nela

Ao fim, depois da emenda da M3-2, na mesma forma:

> **Emenda de `<data do date>`, P-7 — a impressão entra no marco 3.** A fatia 6 ganha a impressão
> pela janela do navegador: a comanda da cozinha e a via do entregador, por um botão no pedido, nas
> larguras de 58 e de 80 mm (PRD, H4.1, o segundo sub-item da 4.1d). Uma **fatia 6b**, entre a 6 e
> a 7, imprime as mesmas vias numa térmica Bluetooth pelo Chrome do Android — Web Bluetooth e
> comandos ESC/POS; no iPhone, só o navegador. **A impressão é do front:** as vias saem dos dados do
> pedido que o painel já lê, e o `order` não ganha rota por causa delas. Decisão do Rafael. O corpo
> fica como está.

E a linha de status, acrescida desta emenda.

### §3.3 · O `README.md` das decisões

As linhas da **025** e da **086** ganham a emenda, na forma que as outras linhas emendadas usam.
**Copie cada linha antes de trocar.**

### §3.4 · A linha 4.1d de `docs/marcos/marco-3.md`

Na coluna **Fatias**, depois do que a M3-2 deixou, acrescente `6 · 6b`. As outras colunas ficam. *A
linha Estado não muda de conta: 4.1d continua contando e incompleta.*

⚠ **A regra 15, antes do commit:**

```bash
grep -rn -e "exibir numa tela própria" -e "reinicia diariamente" -e "Numeração sequencial por loja" docs --exclude-dir=rodadas --include=*.md | cut -c1-180
```

Tem de achar **só** o sub-item da P-6 no `PRD.md` e o corpo da ADR-025 (as linhas 265 a 267, que a
emenda responde). Outra ocorrência é frase que esta rodada deixa falsa: troque, ou pare e diga.

⚠ **Nenhum texto novo usa as formas da segunda passada nem cita na prosa o título da seção de
gatilhos.**

---

## §4 · O razão — **previsão de igualdade**

| | antes | depois |
|---|---|---|
| o recorte estreito devolve | *o que a fila deixou* | **igual** |
| linhas que contam | *o que a fila deixou* | **igual** |
| linhas numeradas | *o que a fila deixou* | **igual** |
| a segunda passada | *o que a fila deixou* | **igual** |

*Medido no clone: o script não move nem o recorte nem a segunda passada. A emenda da ADR-086 não
escreve gatilho.* ⚠ **Se qualquer número se mover, pare.** As histórias continuam 29, e a H4.1
continua com **4** critérios por `grep "^- "`.

---

## §5 · O relatório e o commit

**O relatório:** o §0; as saídas da §2, com a classificação; o `git diff` dos seis arquivos; a busca
da regra 15; a conta do razão.

**Um commit**, com o `PRD.md`, o `pedido.md`, a ADR-025, a ADR-086, o `README.md` das decisões e o
`docs/marcos/marco-3.md`:

```
docs: a comanda da cozinha e a via do entregador entram no marco 3, e o número do pedido reinicia a cada dia
```

Confira com `git diff --cached --name-only` — **seis linhas fora de `docs/rodadas/P-7/`**. A pasta da
rodada entra no mesmo commit (passo 12 do `aplicar-rodada.md`), com as duas conferências de caminho
de máquina e de token. E `git push`. A pasta `p7/` vai para
`_to_delete/p7-aplicada`.
