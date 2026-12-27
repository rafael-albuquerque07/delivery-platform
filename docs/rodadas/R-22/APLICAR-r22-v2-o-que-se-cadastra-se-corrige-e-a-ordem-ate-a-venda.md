# R-22 v2 — o que se cadastra se corrige, a ordem até a venda, e três propostas

**Só texto. Nenhum código, nenhuma migration, nenhum contêiner.** A pasta `r22/` tem este arquivo, o
`aplica-r22.mjs` e a pasta `textos/`, com cinco documentos.

**A v2 substitui a v1, que não foi aplicada.** O `revisor-de-pacote` achou seis bloqueantes, e os seis procediam:

| O que a v1 dizia | O que a v2 diz |
|---|---|
| a venda espera o marco 8 inteiro | espera a nota fiscal; o pagamento online não a segura. *Resposta do Rafael, de 27/12/2026* |
| o Pix do lojista como decidido, sem data | é decisão do Rafael, de 27/12/2026, até um advogado ler o art. 22 |
| as duas trocas no PRD sobre agentes pessoais "com o sim do Rafael", sem data | o sim é de 27/12/2026, e está na lista abaixo |
| ADR-090: o documento é a prova; emenda fiscal e linha 130: os três portões se abrem | o documento, sozinho, não prova nada; só o portão 1 se abre com o piloto |
| proposta dos agentes: um *"nem o canal"* que o PRD não diz | as palavras do `PRD.md`:9 |
| `pronto-para-vender.md`: preços sem endereço, e R$ 280 sem conta | seis fontes no fim, relidas em 27/12, e a conta aberta. **Os preços das placas mudaram:** os da v1 não se confirmaram |

E a ADR-090 passa a citar as linhas 57 e 58 do razão.

**Esta rodada passa na frente da N-2, que está aberta.** O Rafael pediu os textos agora, em 27/12/2026. A pasta `n2/`
fica como está, fora deste commit; a §5 diz a única coisa que se escreve nela.

**O que ela escreve:**

1. **ADR-090** — o que o comerciante cadastra, ele corrige; o que aconteceu se ajusta. Cinco critérios novos no PRD e
   nas tabelas dos marcos 1 e 2.
2. **ADR-091** — a primeira venda espera o atendente do marco 9 e a nota fiscal do 8, nesta ordem.
3. **Três propostas** em `docs/propostas/`: os agentes de terceiros e o canal; o cardápio por foto; pronto para vender.
4. **O que isso contradiz**, trocado na mesma rodada: o PRD, o `README.md` da raiz, o `fechar-marco.md`, o índice das
   decisões, a ADR-077 e a proposta fiscal, por emenda.
5. **O razão:** nove linhas novas, da 144 à 152; a 106 muda de seção, porque disparou; a 130 aponta para a 151.

**Decisões do Rafael que este pacote só registra**, com a data: tudo o que se cadastra se corrige, o cardápio e a loja
antes do resto do marco 3, a permissão separada para marcar o que acabou (24/12); o cardápio publicado é público, e o
endereço é escolha do lojista (24/12); a venda espera o atendente e o fiscal, com o 9 antes do 8 (26/12); o
pagamento online não segura a venda, o Pix cai na conta do lojista até um advogado ler o art. 22, e as duas trocas no PRD
sobre agentes pessoais (27/12).

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -1; git status --short
date +%d/%m/%Y
ls -A r22/ r22/textos/
ls r22/APLICAR-*.md
grep -c "^- \[[1-6]\]" r22/textos/pronto-para-vender.md
echo "== controles (têm de dar 1 e 0):"
grep -c "^| 143 " docs/dividas.md
grep -c "^| 144 " docs/dividas.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` em **`6d63e3c`** (a S-11), igual ao `origin/main`.
- O `git status` mostra **só** `n2/` e `r22/` fora do git. **Se a N-2 já tiver commit, o `main` está adiante: pare e
  diga**, porque as tabelas dos marcos mudaram.
- Só o `APLICAR-r22-v2-…` na pasta. **Se o v1 ainda estiver, pare:** a pasta velha não foi tirada. O `pronto-para-vender.md`
  tem **6** fontes. A linha 143 existe, e a 144 não.
- A saída do `razao.mjs` é o **antes** da §4.

## §1 · As premissas

Medidas num clone de `6d63e3c`, em 27/12/2026, com o script rodado inteiro numa cópia. A §2 reconfere na sua máquina.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | O `catalog` não tem rota que altere produto, grupo, opção nem categoria | medida: três `@PutMapping`, a publicação e as duas de disponibilidade |
| P2 | O `merchant` altera só horário, pedido mínimo, desconto e áreas | medida: quatro `@PutMapping`, no `ConfiguracaoDaLojaController` |
| P3 | O `identity` não troca senha | medida: nenhum `@PutMapping` nem `@PatchMapping` |
| P4 | Marcar o que acabou exige `ALTERAR_PRODUTO` | `MarcarDisponibilidadeService`:139 |
| P5 | O PRD diz que o atendente não altera preço | `PRD.md`:65 |
| P6 | O documento da loja faz parte do cadastro contra o qual a titularidade se confere, e sozinho não prova nada | ADR-029 §3 |
| P7 | Nenhum documento do domínio nem o PRD cita CPF | medida: busca vazia, com controle |
| P8 | As ADRs são 88 arquivos, e o índice diz *"Oitenta e cinco escritas, duas sem objeto"* | medida: já estava atrasado em uma; com as duas novas são 90, ou 88 e as duas sem objeto |
| P9 | O `README.md` da raiz marca o marco 2 com ✅, e o `marco-2.md`:10 diz *"O marco não fecha"* | medida: a marca sai, porque a ADR-090 dá quatro critérios a mais ao marco |
| P10 | Os fatos de fora do repositório nas propostas — preços, regras da Meta, prazos fiscais — vêm com a fonte e a data | lidos entre 24 e 27/12/2026; os que não têm fonte oficial dizem isso |

## §2 · As medições

```bash
grep -rn "@PutMapping" backend/services/catalog-service/src/main --include=*.java
grep -rn "@PutMapping" backend/services/merchant-service/src/main --include=*.java
grep -rn "@PutMapping\|@PatchMapping" backend/services/identity-service/src/main --include=*.java; echo "identity=$?"
sed -n 139p backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/application/usecase/MarcarDisponibilidadeService.java
sed -n 65p docs/PRD.md
grep -rn -i "cpf" docs/dominio docs/PRD.md; echo "cpf=$?"
grep -rl "ASSISTIDO" backend --include=*.java; echo "assistido=$?"
git ls-files "*.py"
grep -c "^| [0-9][0-9][0-9] | " docs/architecture/decisions/README.md
grep -n "Prova de titularidade" docs/architecture/decisions/ADR-029-*.md
grep -rn 'Mapping("/internal' backend/services/catalog-service/src/main --include=*.java
echo "== controles (têm de achar):"
grep -rln -i "cnpj" docs/architecture/decisions
grep -rl "QUALITATIVO" backend/services/catalog-service/src/main --include=*.java
git ls-files "scripts/*.mjs"
```

- Três no `catalog`; quatro no `merchant`; `identity=1`; `cpf=1`; `assistido=1`; nenhum `.py`; 88 linhas no índice;
  uma rota interna no `catalog`, a do `CotacaoController`. **Qualquer diferença: pare**, porque uma frase nova ficou
  falsa.

## §3 · O que se escreve

**Leia o `aplica-r22.mjs` e os cinco textos antes de rodar.** O script confere todas as trocas antes de gravar a
primeira; se uma não casar, nada é escrito.

```bash
node r22/aplica-r22.mjs "$(date +%d/%m/%Y)" "$(git rev-parse --short HEAD)"
git status --short
git diff --stat
```

- `ok: 14 arquivos, 38 trocas; recorte 119 → 124; vindas 63 → 67; contam 140 → 149; numeradas 143 → 152`.
- Nove arquivos mudados e cinco novos, fora `n2/` e `r22/`.
- **Nenhum texto se muda à mão.**

**A regra 15** — as frases que diziam o contrário:

```bash
grep -rIn -i "completo e vendável\|ordem de construção é\|nada se corrige\|01/01/2027" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=r22 --exclude-dir=n2 --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json
```

**Previsão: onze linhas**, e cada uma fica por um motivo:

| Onde | Linhas | Por que fica |
|---|---|---|
| a proposta fiscal | 4 | três são do corpo, que a emenda corrige; a quarta é a emenda |
| `pronto-para-vender.md` | 1 | diz a data antiga para corrigi-la |
| ADR-077 | 2 | o corpo, e a emenda que diz que ele vale até a rodada do cardápio |
| ADR-090 | 1 | cita a ADR-077 |
| ADR-083 e ADR-072 | 2 | *"a ordem de construção é decisão nossa"*, que continua verdadeira |
| `fechar-marco.md` | 1 | a frase nova, com a ADR-091 |

**O que fica citando o PRD por linha:** as propostas `o-cardapio-por-link.md` e
`o-lancamento-os-vales-o-numero-e-a-exportacao.md` citam linhas que esta rodada empurra. Cada uma declara o commit em
que foi conferida, e o gatilho dela manda reconferir. O `marco-1.md` cita uma, e o script a acompanha.

## §4 · O razão — previsão

| | antes | depois |
|---|---|---|
| o recorte estreito | *N* | **N + 5** |
| vindas do recorte | 63 | **67** |
| segundos gatilhos | +48 | **+53** |
| menção que nega um gatilho | −16 | **−17** |
| contam | 140 | **149** |
| numeradas | 143 | **152**, sem buraco |
| a segunda passada | 28 | **28** |

*Na sua máquina, 119 → 124.* **Qualquer outra diferença: pare e diga qual linha.**

## §5 · O relatório e o commit

**Na `n2/RELATORIO.md`, no fim, uma seção** — é a única escrita fora desta rodada, e não entra neste commit:

```markdown
## A R-22 entrou no meio desta rodada

O `main` passou de `6d63e3c` para `<hash da R-22>`, só com texto: a pilha e o front não mudaram. O que muda para esta
rodada: a tabela do marco 1 tem 18 critérios, com a 1.2i logo depois da 1.2h, e a 1.3c desceu uma linha; a do marco 2
tem 9, com a 3.1f, a 3.1g, a 3.1h e a 3.2d. Nenhum dos cinco novos está na folha. O Estado se reconta sobre 18 e 9.
```

**A folha e o pacote da N-2 não se tocam.** E a pasta da S-12 continua sendo da N-2, que já tem o passo que a copia (§6,
item 2): **não a copie agora**, apesar do passo 12 do `aplicar-rodada.md`.

**O passo 12:** `docs/rodadas/R-22/`, com este pacote, o script, os cinco textos e o `RELATORIO.md`; e as duas
conferências, de caminho de máquina e de token, que têm de dar `1`.

**Um commit, com os arquivos pelo nome** — nunca `git add -A`, porque a `n2/` está na raiz:

```bash
git add .claude/skills/metodo-delivery-platform/fechar-marco.md README.md docs/PRD.md docs/dividas.md docs/marcos/marco-1.md docs/marcos/marco-2.md docs/architecture/decisions docs/propostas docs/rodadas/R-22
git diff --cached --name-only
```

São **catorze linhas fora de `docs/rodadas/R-22/`**, e nenhuma de `n2/`. A mensagem:

```
docs: o que se cadastra se corrige, a ordem até a primeira venda, e três propostas — agentes de terceiros, cardápio por foto e pronto para vender
```

`git push`. A `r22/` vai para `_to_delete/r22-aplicada`. **Depois, a N-2 continua do passo em que está.**
