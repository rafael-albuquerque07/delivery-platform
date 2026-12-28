# Aplicar uma rodada

O Rafael extrai uma pasta na raiz do repositório e pede para aplicar o `.md` dela. A ordem:

1. **Leia o pacote inteiro antes do primeiro comando.**
2. **Confira o estado.** `git status --short` vazio e `git log --oneline -1` igual ou adiante do
   que o §0 do pacote diz. Diferente: pare e diga o que achou. **E a pipeline**, a última execução de
   cada workflow no `main`:
   `gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'`
   — workflow vermelho no `main` que o pacote não previu: pare e diga qual, com o
   `gh run view <número> --log-failed`.
3. **Confira o pacote contra [escrever-rodada.md](escrever-rodada.md) — pelo subagente
   `revisor-de-pacote`**, antes do primeiro comando. Achado que muda o que se faz vai para o Rafael
   **antes** de aplicar; achado que não muda nada vai para o relatório. *Se o subagente não estiver
   disponível na sessão, confira você mesmo, item por item da lista dele, e diga que foi assim.*
4. **Meça antes de mudar.** Todas as medições do pacote primeiro, com o comando e a saída inteira.
   Comando que pode voltar vazio leva o controle ao lado.
5. **Onde o pacote diz "pare" ou "o Rafael decide", pergunte** com o que mediu e as opções do
   pacote. **Achado cujo conserto cabe inteiro na pergunta** — o texto novo, com o arquivo e a linha
   de cada afirmação dele (regra 19 do `escrever-rodada.md`) — pode ser consertado no lugar, se o
   Rafael disser sim, **em documento ou em código**: com o sim, a troca vai por um
   `maos-<rodada>.js` na pasta da rodada, que casa cada trecho uma vez só, e o relatório a registra,
   com a previsão de teste que ela mudar. **O que não cabe na pergunta pede versão nova:** um passo
   que não existia, um teste novo, uma decisão que muda o desenho. A R-20, a R-21, a T-1 e a I-1
   foram consertadas assim, cada uma com o seu `maos-` em `docs/rodadas/` — a T-1 trocou a frase do
   400 no código e nos testes, e a I-1, quatro frases em três arquivos, dois
   javadocs e o argumento de um script.
6. **Mude só o que o pacote pede.** Defeito achado no caminho vai para o relatório, não vira
   conserto.
7. **Texto literal se copia do arquivo atual.** Antes de trocar uma linha, cole a linha como está
   e confirme que ela ocorre uma vez só.
8. **O razão (`docs/dividas.md`) segue a ADR-072.** Nenhuma linha se apaga. Os números da igualdade
   antes e depois — `node scripts/razao.mjs` dá os três de uma vez; se qualquer um se mover além do que o pacote previu, pare e diga qual linha.
9. **Testes:** os que o pacote nomear. A suíte do front, sob carga, roda com `--maxWorkers=2`.
   **Rodada que toca `frontend/` ou `contracts/openapi/` roda os seis passos do `frontend.yml`**,
   na ordem dele — `format`, `lint`, `tipos:conferir`, `typecheck`, `test`, `build` —, antes do commit,
   com `frontend/src/api/generated/` já no índice (`git add`), porque o `tipos:conferir` compara a
   árvore com o índice.
   Falha intermitente se relata com as duas execuções — não se dá por passada.
10. **Rodada de medição** — a que o pacote disser que é sem commit — termina com **zero commits** e
    a árvore limpa.
11. **O commit leva a mensagem do pacote, palavra por palavra**, mais as linhas de atribuição. Depois
    `git push` e `git log --stat -1`. **Numa rodada que muda código, antes do commit:**
    `git add -N` nos arquivos novos da rodada, para que o `git diff` mostre o conteúdo deles; depois grave
    `git status --short` e `git diff` (com `--cached`, se já houver algo no índice) num arquivo em
    `_to_delete/`, e passe esse arquivo e o pacote ao subagente **`revisor-de-diff`**. Achado que
    impede o commit vai para o Rafael; o resto, para o relatório. *Sem o subagente na sessão,
    confira você mesmo, item por item da lista dele, e diga que foi assim.*
12. **O pacote aplicado fica em `docs/rodadas/<RODADA>/`, no commit da rodada** — o último, quando
    são dois: a pasta do pacote como rodou, e um `RELATORIO.md` com o relatório resumido, na forma
    do `docs/rodadas/README.md`. **E uma linha no `docs/rodadas/MEDIDAS.md`**, contada como ele manda.
    A contagem de arquivos que o pacote prevê para o commit não inclui a pasta nem essa linha.
    Depois, a pasta original vai para `_to_delete/`, que o git ignora. Não se apaga.
    Rodada de medição não tem commit: a pasta e a linha dela entram em `docs/rodadas/` no commit da rodada que
    vem logo depois. Versão que parou não se guarda: o `RELATORIO.md` da versão aplicada diz que ela
    existiu, até onde foi e por que parou.
    **Antes do commit, as duas conferências do que entra na pasta** — as duas têm de dar `1`:

    ```bash
    grep -rn -i "c:/users\|c:\\\\users\|appdata\|~1\." docs/rodadas/<RODADA>; echo "maquina=$?"
    grep -rln "gho_\|ghp_\|github_pat_" docs/rodadas/<RODADA>; echo "token=$?"
    ```

    Pacote que cite esses padrões como texto — o da S-9 cita — sai da busca por `--exclude`, com o
    nome do arquivo, e o relatório diz qual.

## O relatório

O que se mediu (comando e saída) · o que se mudou (arquivo e linha) · cada pergunta ao Rafael e a
resposta dele · o que ficou de fora, e por quê · o estado final (`git status --short`,
`git log --oneline -1`) · **por último, a linha da rodada no `docs/rodadas/MEDIDAS.md`**.

⚠ **Nunca no relatório:** linha do `.env` que o pacote não nomeou, token, senha, nem caminho com o
nome de usuário do Windows. **E nenhum `ls -l` nem `ls -la`**, nem para olhar uma pasta por conta
própria: a coluna do dono é o nome de usuário da máquina. Use `ls -A` (regra 11 do
`escrever-rodada.md`; na S-6 e na S-7, o nome saiu no relatório por essa coluna). Desde a S-9, a
guarda do Bash (`.claude/hooks/guarda-do-bash.mjs`) recusa esses comandos antes de rodarem.

⚠ **No Git Bash, `grep -i` com mais de um `-e` aborta** (saída 134), e o que sai é o número do
erro, não a conta. Junte as alternativas num padrão só: `grep -i "uma\|outra"` (regra 17 do
`escrever-rodada.md`). Se um pacote trouxer a forma que aborta, rode a forma de um padrão só e
diga no relatório; a guarda do Bash também recusa essa forma. E busca sua de frase antiga em
`docs` leva `--exclude-dir=rodadas`; as conferências de caminho de máquina e de token do passo 12
não levam, porque é em `docs/rodadas/` que elas olham.
