# Escrever uma rodada

Cada regra aqui nasceu de um pacote que errou. **Quem escreve segue; quem aplica confere.**

## A forma

- **§0 · Antes de tudo:** o commit esperado do `main`, a data pelo `date`, e um controle que tem de
  achar algo da rodada anterior.
- **§1 · O que a rodada é**, e o que ela não toca.
- **A tabela de premissas.** Cada coisa que o pacote supõe sobre o repositório, sobre a máquina ou
  sobre as ferramentas, marcada **medida** (por qual rodada, em que data) ou **não medida**.
  Premissa não medida vira medição da própria rodada, antes de qualquer mudança.
- **§2 · As medições**, **§3 · O que se escreve**, **§4 · O razão** com a previsão dos números,
  **§5 · O relatório e o commit**, com a mensagem pronta.
- **A aposta**, se a rodada prevê um resultado: escrita antes, comparada no relatório.

## As regras

1. **Controle só sobre o que está no repositório.** *"Confira contra a medição X"* exige o caminho
   do arquivo onde X está escrito. **Medição que só existe num relatório colado na conversa não
   está no repositório.**
2. **O silêncio de um documento se mede.** Antes de escrever *"o documento não diz"*, um `grep`
   com a saída. *Um resumo da conversa não é a conversa.*
3. **Texto para trocar se copia do arquivo atual**, nunca da memória — inclusive o trecho de um
   `sed`, de um `Edit` ou de um `vi.mock`.
4. **Os ramos são os do documento.** Uma bifurcação usa as categorias que o documento usa, não as
   que quem escreve imaginou.
5. **Um corte leva a razão que o documento dá, ou nenhuma.** Não se inventa motivo para tirar algo.
6. **Regra escrita para um caso se testa contra todos.** Antes de entregar, uma varredura: a regra
   pega todos os casos que deveria, e só eles.
7. **Custo se mede antes de prometer.** Disco, tempo, tamanho: com comando, não *"deve dar menos
   de…"*.
8. **Guarda que exige permissão vem com o comando para o Rafael.** O pacote nunca escreve
   "autorizado" por ninguém.
9. **Toda referência aponta para dentro do repositório.** Um número de nota ou de defeito que só
   existe fora daqui não serve de razão.
10. **O que é do Rafael vai como pergunta**, com os fatos medidos e as opções. Quem escreve pode
    recomendar; a recomendação não vale como resposta.
11. **Segredo nunca entra no pacote.** O pacote manda imprimir do `.env` só a linha que precisa, por
    comando que imprima só ela — e de preferência só a contagem (`grep -c`).
    E nenhum comando imprime o dono de arquivo: `ls -A`, nunca `ls -l` nem `ls -la` — o dono é o
    nome de usuário da máquina.
12. **Rodada de código diz que critérios cobre, e que teste prova cada um.** E atualiza a linha
    de cada critério em `docs/marcos/marco-N.md`.
13. **O comando de um fato negativo procura a forma da peça, não a palavra.** *"Não há rota
    interna"* se prova com `Mapping("/internal`, não com `/internal/` — que acha javadoc e
    cliente. E vem com um controle que acha a mesma forma em outro lugar. **E o `$?` que se lê é
    o do `grep`:** nada de pipe depois dele — o código de saída de um pipe é o do último comando,
    e `false | cat; echo $?` dá `0`. O corte da saída, se precisar, vai num comando à parte.
14. **Comando que vai para célula de tabela não tem `|`.** Nem como separador, nem dentro do
    padrão: onde o padrão começa com `|`, use `.`.
15. **Decisão que muda o que vale procura as frases que diziam o contrário — no repositório
    inteiro.** Uma pasta nova no git, uma porta, um consumidor, uma regra, uma propriedade: o pacote
    traz a busca das frases que afirmam o antigo e troca cada uma na mesma rodada; no corpo de uma
    ADR, por emenda. A que fica, fica com o motivo escrito. **A busca não escolhe tipo de arquivo**
    — `.sh`, `.example`, `.yml`, javadoc e comentário também afirmam —, e só tira o que não é do
    repositório:

    ```bash
    grep -rIn -i "<fragmentos>" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=<a pasta do pacote> --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json
    ```

    **E procura pelas palavras, não pela linha:** uma frase quebra em duas linhas, e o `grep` só
    acha o pedaço que coube numa. Cada frase antiga vira **fragmentos de até três palavras**, cada
    um numa alternativa do padrão. **A previsão conta também as linhas que a própria rodada
    escreve**: a frase nova que diz o que a antiga dizia casa com o mesmo padrão. Na I-1, a busca não
    achou quatro frases que ficaram falsas — duas no `docs/como-subir-local.md`, uma no
    `.env.example`, uma em `scripts/` —, nem a do `merchant`, quebrada em duas linhas; e a conta
    prevista errou pela frase nova que o conserto no lugar escreveu (`docs/rodadas/I-1/RELATORIO.md`,
    os achados 1 e 2 da v3 e a regra 15).
16. **Mutação se desfaz pela cópia, e a previsão sai das asserções.** Antes de mutar, o arquivo
    é copiado para fora da árvore; depois, restaurado da cópia, com `diff` vazio — `git checkout`
    não desfaz mutação em arquivo que o git não conhece. E *"cai o caso N, e só ele"* se escreve
    lendo o que cada caso afirma, não o título dele: dois casos que afirmam a mesma coisa caem juntos.
17. **A busca do pacote roda no Git Bash, e a de frase antiga fica fora de `docs/rodadas/`.**
    `grep -i` leva um padrão só: com mais de um `-e`, ele aborta no Git Bash do Rafael (saída 134),
    e a conta prevista vira o número do erro — desde a S-9, a guarda do Bash o recusa antes de
    rodar. As alternativas vão num padrão, com `\|` — `grep -rn -i "imprim\|impress"`. Em célula
    de tabela, onde `|` não entra (regra 14): um padrão só que cubra as grafias sem `|` —
    `grep -rn -i "rate.\?limit"` —, ou sem `-i`, com as grafias em `-e`. A busca de frase antiga —
    a do razão e a da regra 15 — que percorre `docs` leva `--exclude-dir=rodadas`: os pacotes
    guardados lá citam as frases antigas. **As conferências de caminho de máquina e de token não
    levam:** é em `docs/rodadas/` que elas olham (`aplicar-rodada.md`, passo 12).
18. **Pacote reenviado muda de nome, e o §0 confere qual está na pasta.** Uma versão nova é
    `APLICAR-<rodada>-v2-…`, e o §0 lista os `APLICAR-` da pasta e diz o nome inteiro desta versão:
    se sair outro, ou dois, quem aplica para. Na S-7, a versão reenviada tinha o mesmo nome da primeira, nada no §0
    as distinguia, e a primeira foi aplicada.
19. **Frase que se apoia numa fonte traz o trecho entre aspas, com o arquivo e a linha, e a
    paráfrase só vem depois.** Conferir que a linha existe não é conferir a frase: lê-se o
    parágrafo em volta e, numa ADR, **as emendas também** — o corpo não se reescreve, e o que mudou
    depois só está nelas. **Na correção de um achado, a frase nova sai da fonte aberta, nunca do
    resumo do achado**, e a medição de um caso não se estende a outro que ela não cobriu. Nasceu de
    quatro rodadas, cada uma no seu `RELATORIO.md` em `docs/rodadas/`: a R-19 v5 citou a
    ADR-068 sem a emenda de 22/11; a R-20 v5 escreveu *"três gatilhos no sistema, sem o modelo"*
    contra o `conversa.md`:176; a R-21 v5 citou a ADR-025:40 sem ler a :32, a :33 e a :42, e
    parafraseou o `conversa.md`:272 como se valesse só fora da janela de 24 horas; e na I-1 o parêntese
    do `SecurityConfig` do `catalog` — redigido por quem escreve os pacotes e passado ao agente na
    resposta do Rafael, que o relatório registra como texto dele — estendeu ao `catalog` uma medição
    feita sem token no `identity`; o `revisor-de-diff` o apontou, e a S-11 o conserta.
20. **Antes de abrir um arquivo, ou de aplicar uma ADR a um serviço que ela não cobria, o pacote
    procura no razão as linhas que citam o arquivo, o serviço e a ADR**, e diz o que cada uma pede:
    um gatilho pode disparar pela rodada. Com os nomes da rodada — `grep -n "SecurityConfig\|identity\|ADR-053" docs/dividas.md`.
    **E aplica a ADR inteira:** a chave de configuração, o teste e a frase que ela decide vêm
    junto da parte que a rodada queria. Na I-1 v1, a ADR-053 foi aplicada ao `identity` sem a chave
    que ela exige, a linha 29 do razão não era tratada, e a 24 foi achada e adiada, deixando de pé
    uma frase falsa (`docs/rodadas/I-1/RELATORIO.md`, A1 a A3).
21. **Um número que resume uma lista se mede pela forma da peça, e o texto que o escreve lista os
    itens.** *"Catorze tratadores"* se conta com `grep -c "^\s*@ExceptionHandler("` — sem a âncora,
    a menção no javadoc entra na conta —, e o script da rodada confere a lista contra o código, ou
    para. Na T-1, o *"Dez"* virou *"Treze"* com a lista de baixo ainda nos dez
    (`docs/rodadas/T-1/RELATORIO.md`, o passo `lista`), e o relatório dela diz que o `merchant` tinha
    **12** tratadores antes da rodada (:45), contados sem âncora — eram 11. A P8 do pacote da I-1
    registra o erro. *A afirmação universal — "todos", "nenhum", "N de N" — tem dono: a armadilha do
    `CLAUDE.md` (:357), que o `metodo-das-rodadas.md`:70 a :73 aponta. Esta regra é o caso da
    contagem que resume uma lista.*
