# R-26 v3 — as pontas dos marcos 1 e 2, e o link em que o cliente monta o pedido

**Quatro testes no front e texto. Nenhum código de produção, nenhuma migration, nenhum contêiner.** A `metodo-delivery-platform` vale: o
`revisor-de-pacote` antes do primeiro comando.

**A pasta `r26/`** tem este arquivo, o `aplica-r26.mjs` e o `agentes-2-2.md`.

**Esta é a v3; a v1 e a v2 não foram aplicadas.** A v2 dizia em que momento a página pede o número. A v3 deixou de esperar a N-2, a pedido do Rafael.

**Esta rodada passa na frente da N-2, que está aberta.** Ela não toca na coluna **exercida** de nenhuma tabela, no `passagem-humana.md` nem na folha que o Rafael está
preenchendo: **não abra a pasta `n2-v2/` nem o `_to_delete/n2-v2-folha.md`.** Aplica igual se a N-2 já estiver registrada. **Só não aplique com o registro dela pela metade**, e o §0
confere.

**O que ela faz:**

| Parte | O que muda |
|---|---|
| **2.1c** | quatro testes da recusa por permissão, em três telas que a tratavam sem teste. O critério continua em parte, com a lista do que falta |
| **2.1a** | o teste de *"ver apenas aquela loja"* já existia, e a tabela não o citava |
| **1.2h** | fica no marco 1 só o configurar. O que o mínimo conta, e a recusa, já são da H4.5 (4.5b), no marco 3 |
| **2.2d e 3.2b** | a tabela passa a dizer que tela serve cada uma |
| **o Estado dos dois marcos** | contado da tabela pelo script |
| **`README.md`** | deixa de dizer que o marco 2 foi *"cumprido em 15/10"* |
| **o caixa da loja** | o `liquidacao.md` §6 e a nota da H7.3 passam a apontar a seção certa e o dono (achado da R-25) |
| **o cardápio por link** | §2.1 da proposta: o cliente monta no link e confirma na conversa, com lembrete |
| **quem paga a Meta** | fica para o 7a, com os números, na ADR-075 e no PRD §9 |
| **a fatia 4** | grava a hora e quem fez cada mudança de estado, desde o primeiro pedido (ADR-086) |
| **os agentes de terceiros** | §2.2: o pedido enviado de verdade em 28/12 |

**As respostas do Rafael, todas de 31/12/2026, dadas a quem escreveu o pacote. Não se perguntam de novo:**

| Pergunta | Resposta |
|---|---|
| Dividir o pedido mínimo entre os marcos 1 e 3? | sim |
| O cadastro no celular, sem teste (1.1a)? | **uma rodada própria**, com um navegador na largura de um celular. **Não é esta:** a 1.1a continua em parte |
| Quem paga as mensagens à Meta? | decide-se no 7a |
| O cliente monta no link e confirma no WhatsApp? | sim |
| O lembrete para quem não enviou? | já no 7a, com o número pedido na página |
| Em que momento a página pede o número? | quando o primeiro item entra no pedido, e com *"Agora não"* |
| O link do WhatsApp abre de dentro do Instagram? | ele testou e abriu |

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A r26/
echo "== controles (têm de dar 1 e 0; o da N-2, o que for):"
grep -c "^| R-25 " docs/rodadas/MEDIDAS.md
grep -c "2.1c · no 403" frontend/src/painel/NovoProduto.test.tsx
grep -c "(N-2)" docs/operacao/passagem-humana.md
node scripts/razao.mjs
grep -n "^\*\*Estado:" -A2 docs/marcos/marco-1.md docs/marcos/marco-2.md
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a R-25 (`6aaa868`) ou adiante. O `git status` mostra `r26/` e as pastas de pacote que tenham sobrado, a `n2-v2/` entre elas. **Arquivo modificado é
  parada:** pode ser o registro da N-2 em andamento.
- **O `ls` mostra um `APLICAR-` só, o `APLICAR-r26-v3-as-pontas-dos-marcos-1-e-2-e-o-link-que-monta.md`.** Se sair o de outra versão, ou mais de um, pare.
- O `razao.mjs`: **130 · 28 · 162**. Esta rodada não muda nenhum dos três.
- **Os dois Estados são o antes da §4.**

## §1 · As premissas

Medidas em 02/01/2027 num clone de `6aaa868`, sem a N-2 e com ela simulada.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas casam uma vez cada | medida, nos dois casos. Se uma não casar, o script para sem escrever nada, e diz qual |
| P2 | A N-2 só mexe na coluna exercida e no Estado das duas tabelas | lida no pacote dela, §5. O script não toca na coluna exercida, e para se ela mudar |
| P2b | Nenhum passo da folha usa a frase que muda no critério 1.2h | lida: o passo 11 cita só o código do critério |
| P3 | As três telas já mostram a frase própria no 403 | lida: a `fraseDaRecusa` descarta o texto do servidor no 403, e cada tela passa a frase dela |
| P4 | Os quatro testes provam a frase | medida: as quatro mutações da §3 |
| P5 | O *"ver apenas aquela loja"* tem teste | lido: `MinhasLojasControllerIT`, *"a pessoa A não vê a loja da pessoa B"* |
| P6 | A `PainelPage` já testa a loja de outra pessoa pela tela | lido: o caso C13 |
| P7 | O preço das mensagens | R$ 0,035, da página de ajuda de um concorrente; R$ 0,32 do *marketing*, de fonte de terceiros. **A tabela da Meta em reais não foi aberta**, e o texto diz isso |

## §2 · As medições

```bash
grep -n "139 \|143 \|144 " docs/dividas.md | grep "^[0-9]*:| 1[34]" | cut -c1-110
grep -rIn "sobre o valor dos itens\|§9 e não tem dono\|§10 e não tem dono" docs CLAUDE.md README.md --include=*.md --exclude-dir=rodadas | cut -c1-140
```

- As linhas **139**, **143** e **144** do razão esperam a primeira rodada que desenhar o 7a. **Esta não desenha:** ela guarda o que já se decidiu, e o gatilho delas não dispara.

## §3 · Os testes

```bash
node r26/aplica-r26.mjs testes
cd frontend && npm run format && npm run lint && npm run tipos:conferir && npm run typecheck && npm test && npm run build; cd ..
```

O script diz `ok, testes: 3 arquivos, 3 trocas`. **O front vai de 256 a 260 testes.** Os quatro nascem verdes, porque a tela já fazia certo: quem os prova são as mutações.

**As mutações**, uma por vez, desfeitas pela cópia (regra 16):

| Em | O que se troca | Cai |
|---|---|---|
| `ConvidarParaEquipe.tsx` | tire a entrada `403` do mapa da recusa | só *"2.1c · no 403, diz que falta permissão, e não o texto genérico do servidor"* |
| `NovoProduto.tsx` | o mesmo | só *"2.1c · no 403, diz que falta permissão, e o que foi digitado não se perde"* |
| `CardapioPorSecao.tsx`, criar seção | o mesmo | só *"2.1c · no 403 ao criar a seção, diz que falta permissão"* |
| `CardapioPorSecao.tsx`, publicar | a frase de publicar vira `'x'` | só *"2.1c · no 403 ao publicar, diz que falta permissão, ao lado do produto"* |

**O primeiro commit**, só com `frontend/`:

```
test: a recusa por permissão nas três telas que a tratavam sem teste (2.1c)
```

## §4 · Os documentos

```bash
node r26/aplica-r26.mjs docs "$(date +%d/%m/%Y)" "$(git log --format=%h -1)"
node scripts/razao.mjs
git diff --stat
```

O script diz `ok, docs: 12 arquivos, 31 trocas` e imprime os dois Estados novos.

- **Confira cada Estado contra a tabela, critério por critério.** A conta é do script, e a tabela é de quem andou: se divergirem, o defeito é do script, e o Estado se escreve à mão, com o
  motivo no relatório.
- **Nenhum dos dois marcos fecha nesta rodada:** quase toda a coluna exercida espera a N-2, e a 1.1a espera também a rodada do celular. O Estado vai dizer que faltam muitos, e é verdade.
- **O script fica em `docs/rodadas/R-26/`, e a N-2 usa o passo `estado` dele** para recontar depois de escrever a coluna exercida.
- **O razão não muda.** Se a segunda passada subir, diga qual linha.

**A busca da regra 15:**

```bash
grep -rIn -i "não existe carrinho\|carrinho e checkout\|procurar o carrinho" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=r26 --exclude-dir=n2-v2 --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json | cut -c1-150
```

**Oito linhas, e todas ficam.** O `CLAUDE.md`, a ADR-006, a ADR-018, a ADR-021, o índice, o `premissas-do-front.md` e o §1 da própria proposta dizem o que vale hoje: nenhum código monta pedido fora da conversa. Quem as muda é a ADR do 7a, e a
proposta passa a dizer isso.

## §5 · O relatório e o segundo commit

**O relatório**, que vira o `docs/rodadas/R-26/RELATORIO.md`: o §0; a §2; as quatro mutações; as conferências do front; os dois Estados, antes e depois, e a sua conferência; a resposta do
`revisor-de-pacote`; o razão; **e a linha da R-26 no `docs/rodadas/MEDIDAS.md`**, que também fecha o relato no chat.

**O segundo commit**, com `docs/` e o `README.md`:

```
docs: as pontas dos marcos 1 e 2, e o link em que o cliente monta o pedido — emendas das ADRs 075 e 086
```

Depois, `git push`. **Espere o workflow do front ficar verde antes de dizer que terminou.**
