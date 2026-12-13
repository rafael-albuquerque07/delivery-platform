// S-11 v3 — roda da raiz do repositório:
//   node s11/aplica-s11.js DD/MM/AAAA <commit-de-partida>
// Três regras novas e duas ampliadas no escrever-rodada.md, os itens do revisor de pacote, o
// conserto no lugar no aplicar-rodada.md, o teste de uma linha no README das decisões, as emendas
// das ADRs 072 e 075, o índice, e o razão: a linha 143, das três perguntas da ADR-075, e o cabeçalho.
// Cada troca casa uma vez só, ou nada é escrito.
const fs = require('fs');
const [data, commit] = process.argv.slice(2);
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida');
const M = '.claude/skills/metodo-delivery-platform/';
const dir = 'docs/architecture/decisions';
const achar = (pref) => {
  const l = fs.readdirSync(dir).filter((f) => f.startsWith(pref));
  if (l.length !== 1) throw new Error(pref + ': ' + l.length);
  return dir + '/' + l[0];
};
const a072 = achar('ADR-072-');
const a075 = achar('ADR-075-');
const a084 = achar('ADR-084-');
const SC = 'backend/services/';

// ── o escrever-rodada.md ───────────────────────────────────────────────────

const regra13Antes =
  '    cliente. E vem com um controle que acha a mesma forma em outro lugar.\n';
const regra13Depois =
  '    cliente. E vem com um controle que acha a mesma forma em outro lugar. **E o `$?` que se lê é\n' +
  '    o do `grep`:** nada de pipe depois dele — o código de saída de um pipe é o do último comando,\n' +
  '    e `false | cat; echo $?` dá `0`. O corte da saída, se precisar, vai num comando à parte.\n';

const regra15Antes =
  '15. **Decisão que muda o que vale procura as frases que diziam o contrário.** Uma pasta nova no\n' +
  '    git, uma porta, um consumidor, uma regra: o pacote traz o `grep` das frases que afirmam o\n' +
  '    antigo — `CLAUDE.md`, ADRs, skills, agentes, `.gitignore`, `docs/`, `contracts/` — e troca\n' +
  '    cada uma na mesma rodada; no corpo de uma ADR, por emenda. A que fica, fica com o motivo escrito.\n';
const regra15Depois =
  '15. **Decisão que muda o que vale procura as frases que diziam o contrário — no repositório\n' +
  '    inteiro.** Uma pasta nova no git, uma porta, um consumidor, uma regra, uma propriedade: o pacote\n' +
  '    traz a busca das frases que afirmam o antigo e troca cada uma na mesma rodada; no corpo de uma\n' +
  '    ADR, por emenda. A que fica, fica com o motivo escrito. **A busca não escolhe tipo de arquivo**\n' +
  '    — `.sh`, `.example`, `.yml`, javadoc e comentário também afirmam —, e só tira o que não é do\n' +
  '    repositório:\n' +
  '\n' +
  '    ```bash\n' +
  '    grep -rIn -i "<fragmentos>" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=<a pasta do pacote>\n' +
  '    ```\n' +
  '\n' +
  '    **E procura pelas palavras, não pela linha:** uma frase quebra em duas linhas, e o `grep` só\n' +
  '    acha o pedaço que coube numa. Cada frase antiga vira **fragmentos de até três palavras**, cada\n' +
  '    um numa alternativa do padrão. **A previsão conta também as linhas que a própria rodada\n' +
  '    escreve**: a frase nova que diz o que a antiga dizia casa com o mesmo padrão. Na I-1, a busca não\n' +
  '    achou quatro frases que ficaram falsas — duas no `docs/como-subir-local.md`, uma no\n' +
  '    `.env.example`, uma em `scripts/` —, nem a do `merchant`, quebrada em duas linhas; e a conta\n' +
  '    prevista errou pela frase nova que o conserto no lugar escreveu (`docs/rodadas/I-1/RELATORIO.md`,\n' +
  '    os achados 1 e 2 da v3 e a regra 15).\n';

const regrasNovas =
  '19. **Frase que se apoia numa fonte traz o trecho entre aspas, com o arquivo e a linha, e a\n' +
  '    paráfrase só vem depois.** Conferir que a linha existe não é conferir a frase: lê-se o\n' +
  '    parágrafo em volta e, numa ADR, **as emendas também** — o corpo não se reescreve, e o que mudou\n' +
  '    depois só está nelas. **Na correção de um achado, a frase nova sai da fonte aberta, nunca do\n' +
  '    resumo do achado**, e a medição de um caso não se estende a outro que ela não cobriu. Nasceu de\n' +
  '    quatro rodadas, cada uma no seu `RELATORIO.md` em `docs/rodadas/`: a R-19 v5 citou a\n' +
  '    ADR-068 sem a emenda de 22/11; a R-20 v5 escreveu *"três gatilhos no sistema, sem o modelo"*\n' +
  '    contra o `conversa.md`:176; a R-21 v5 citou a ADR-025:40 sem ler a :32, a :33 e a :42, e\n' +
  '    parafraseou o `conversa.md`:272 como se valesse só fora da janela de 24 horas; e na I-1 um texto\n' +
  '    de quem escreve os pacotes, ditado ao agente na\n' +
  '    aplicação, estendeu ao `catalog` uma medição feita sem token no `identity` — o `revisor-de-diff`\n' +
  '    o apontou, e a S-11 o conserta no `SecurityConfig` do `catalog`.\n' +
  '20. **Antes de abrir um arquivo, ou de aplicar uma ADR a um serviço que ela não cobria, o pacote\n' +
  '    procura no razão as linhas que citam o arquivo, o serviço e a ADR**, e diz o que cada uma pede:\n' +
  '    um gatilho pode disparar pela rodada. Com os nomes da rodada — `grep -n "SecurityConfig\\|identity\\|ADR-053" docs/dividas.md`.\n' +
  '    **E aplica a ADR inteira:** a chave de configuração, o teste e a frase que ela decide vêm\n' +
  '    junto da parte que a rodada queria. Na I-1 v1, a ADR-053 foi aplicada ao `identity` sem a chave\n' +
  '    que ela exige, a linha 29 do razão não era tratada, e a 24 foi achada e adiada, deixando de pé\n' +
  '    uma frase falsa (`docs/rodadas/I-1/RELATORIO.md`, A1 a A3).\n' +
  '21. **Um número que resume uma lista se mede pela forma da peça, e o texto que o escreve lista os\n' +
  '    itens.** *"Catorze tratadores"* se conta com `grep -c "^\\s*@ExceptionHandler("` — sem a âncora,\n' +
  '    a menção no javadoc entra na conta —, e o script da rodada confere a lista contra o código, ou\n' +
  '    para. Na T-1, o *"Dez"* virou *"Treze"* com a lista de baixo ainda nos dez\n' +
  '    (`docs/rodadas/T-1/RELATORIO.md`, o passo `lista`), e o relatório dela diz que o `merchant` tinha\n' +
  '    **12** tratadores antes da rodada (:45), contados sem âncora — eram 11. A P8 do pacote da I-1\n' +
  '    registra o erro. *A afirmação universal — "todos", "nenhum", "N de N" — tem dono: a armadilha do\n' +
  '    `CLAUDE.md` (:357), que o `metodo-das-rodadas.md`:70 a :73 aponta. Esta regra é o caso da\n' +
  '    contagem que resume uma lista.*\n';

// ── o revisor de pacote ────────────────────────────────────────────────────

const item6Antes =
  '   (`Mapping("/internal`, `interface X`), e não a palavra? Tem um controle que acha a mesma forma em\n' +
  '   outro lugar?\n';
const item6Depois =
  '   (`Mapping("/internal`, `interface X`), e não a palavra? Tem um controle que acha a mesma forma em\n' +
  '   outro lugar? O `$?` que o pacote lê é o do `grep`, sem pipe depois dele?\n';

const item19Antes =
  '    frases que afirmam o contrário: em `CLAUDE.md`, ADRs, skills, agentes, `.gitignore`, `docs/`,\n' +
  '    `contracts/`. Cada uma que o pacote não troca, nem emenda, é achado.\n';
const item19Depois =
  '    frases que afirmam o contrário: em `CLAUDE.md`, ADRs, skills, agentes, `.gitignore`, `docs/`,\n' +
  '    `contracts/`, e também em `.sh`, `.example`, `.yml`, javadoc e comentário. Procure por\n' +
  '    fragmentos de até três palavras: a frase pode estar quebrada em duas linhas. Cada uma que o\n' +
  '    pacote não troca, nem emenda, é achado. **E a busca do próprio pacote** olha a árvore inteira,\n' +
  '    sem `--include`, e a previsão conta as frases que a rodada escreve?\n';

const itensNovos =
  '23. **A fonte entre aspas** (regra 19). Cada frase nova do pacote que diz o que uma fonte diz traz\n' +
  '    o trecho entre aspas, com arquivo e linha? Abra a fonte: o parágrafo em volta e, numa ADR, as\n' +
  '    emendas. A frase diz o mesmo que o trecho? Uma medição estendida a um caso que ela não cobriu\n' +
  '    é achado.\n' +
  '24. **Os gatilhos que a rodada pode disparar** (regra 20). Liste os arquivos que o pacote abre, os\n' +
  '    serviços e as ADRs que ele aplica, e procure cada nome no `docs/dividas.md`. Cada linha do razão\n' +
  '    que a rodada dispara e o pacote não trata é achado. A ADR aplicada vem inteira — a chave, o\n' +
  '    teste, a frase?\n' +
  '25. **O número que resume uma lista** (regra 21). Cada *"N coisas"* do pacote: o comando que o mede\n' +
  '    tem âncora na forma da peça? O texto lista os N, e o script confere a lista contra o código?\n';

// ── o aplicar-rodada.md ────────────────────────────────────────────────────

const passo5Antes =
  '5. **Onde o pacote diz "pare" ou "o Rafael decide", pergunte** com o que mediu e as opções do\n' +
  '   pacote.\n';
const passo5Depois =
  '5. **Onde o pacote diz "pare" ou "o Rafael decide", pergunte** com o que mediu e as opções do\n' +
  '   pacote. **Achado cujo conserto cabe inteiro na pergunta** — o texto novo, com o arquivo e a linha\n' +
  '   de cada afirmação dele (regra 19 do `escrever-rodada.md`) — pode ser consertado no lugar, se o\n' +
  '   Rafael disser sim, **em documento ou em código**: com o sim, a troca vai por um\n' +
  '   `maos-<rodada>.js` na pasta da rodada, que casa cada trecho uma vez só, e o relatório a registra,\n' +
  '   com a previsão de teste que ela mudar. **O que não cabe na pergunta pede versão nova:** um passo\n' +
  '   que não existia, um teste novo, uma decisão que muda o desenho. A R-20, a R-21, a T-1 e a I-1\n' +
  '   foram consertadas assim, cada uma com o seu `maos-` em `docs/rodadas/` — a T-1 trocou a frase do\n' +
  '   400 no código e nos testes, e a I-1, dois javadocs e o argumento de um script.\n';

// ── o teste de uma linha, no README das decisões, e a emenda da ADR-072 ────

const testeAntes =
  '**O teste de uma linha:** *alguém que não seja nós pode fazer isso acontecer?* Se não, não é\n' +
  'gatilho.\n';
const testeDepois =
  '**O teste de uma linha:** *isto acontece mesmo que ninguém se lembre desta dívida?* — porque o\n' +
  'mundo o traz, ou porque o caminho do produto o traz. Se só acontece quando alguém decidir fazê-lo\n' +
  'por causa dela, não é gatilho. *"O `order` ganhar código"* e *"a primeira rodada que desenhar a\n' +
  'fatia 4"* passam: o marco 3 os traz de qualquer jeito. *"O dia em que existir comando que enumere\n' +
  'regra duplicada"* não passa: o comando só existe se alguém o escrever por causa da dívida. *Até a\n' +
  'S-11 o teste perguntava se alguém que não seja nós pode fazer isso acontecer, e o próprio exemplo\n' +
  'da ADR-072 §1 não passava nele (ADR-072, emenda de ' + data + ').*\n';

const emenda072 =
  '\n## Emenda de ' + data + ', S-11 — o teste de uma linha pergunta se a condição chega sozinha\n\n' +
  'A §1 dá como teste *"alguém que não seja nós pode fazer isso acontecer?"*, e dá como exemplo que\n' +
  'vale *"o `order` ganhar código"* — que só nós fazemos. O exemplo não passa no teste da mesma\n' +
  'seção. As linhas 33, 118, 120, 129, 133, 135 e 138 a 142 do razão usam a forma *"a primeira rodada\n' +
  'que…"*, que também não passa. Na R-19, o Rafael manteve a forma nas linhas 135 e 138\n' +
  '(`docs/rodadas/R-19/RELATORIO.md`, *"Fora do que esta rodada faz"*), e as linhas 139 a 142 a\n' +
  'repetiram depois. **Decisão do Rafael, em ' + data + ', na aplicação da S-11: cede o teste.**\n' +
  '\n' +
  '**O teste passa a perguntar o que a §1 queria separar:** *isto acontece mesmo que ninguém se lembre\n' +
  'desta dívida?* A rodada que desenha a fatia 4 acontece porque o marco 3 a pede, e não por causa da\n' +
  'linha 141; o comando que enumera regra duplicada só existe se alguém o escrever por causa da linha\n' +
  '96. **Nenhuma linha do razão muda de lado:** a 94 e a 95 são instruções de permanência, pela emenda\n' +
  'de 16/10/2026 (2) à ADR-071; a 96 continua sem passar; as onze que usam a forma passam. A redação\n' +
  'mora no `README.md` das decisões (§2).\n' +
  '\n' +
  '**As seções que dizem *"nenhum"* foram relidas** — as dezesseis menções que a linha *"menção que\n' +
  'nega um gatilho"* do razão subtrai. Só três se apoiavam no teste antigo: a desta ADR, a da 075 e a\n' +
  'da 083, todas abaixo. As outras não têm condição nenhuma — a decisão vale desde já, ou o gatilho\n' +
  'anterior foi cumprido —, ou têm instrução de permanência (ADR-027:212), e o teste novo não as muda.\n' +
  '\n' +
  '**As frases que diziam o teste antigo, e o que acontece com cada uma.** O `README.md` das decisões é\n' +
  'o dono da redação, e muda no lugar: o teste, *"condição que o mundo cumpre"* e *"condição que\n' +
  'depende de nós decidirmos"*. Nas ADRs, o corpo fica, e cada frase fica com o motivo:\n' +
  '\n' +
  '| Onde | A frase | Por que fica |\n' +
  '| --- | --- | --- |\n' +
  '| ADR-072:43, :148 e a tabela da §1 (:49 e :50) | *"condição que o mundo cumpre"*, *"o mundo cumpre"*, *"nós decidimos"* | o que elas querem separar é o que o teste novo separa; esta emenda as lê assim |\n' +
  '| ADR-072:76 e :77, :125 a :127 | o item que o rascunho desta ADR tinha, *"quem escreve ADR somos nós"* | o item é instrução de permanência — vale todo dia —, e fica fora do razão pelo outro teste, o da emenda de 16/10/2026 |\n' +
  '| ADR-071:225 e :233 | *"Condição que depende de nós decidirmos é pergunta não feita"*; o censo da R-4 | o comando só existe se alguém o escrever por causa da dívida: não passa no teste novo; e o censo é história |\n' +
  '| ADR-072:115 | o marcador explícito recusado, *"a condição seria uma decisão nossa"* | o marcador só existe se alguém o escrever por causa disso: não passa no teste novo |\n' +
  '| ADR-011:358 | *"pagar é decisão nossa"* | pagar só acontece se alguém decidir: não passa no teste novo |\n' +
  '| ADR-083:61 | *"A ordem de construção é decisão nossa"* | rever a ordem só acontece se alguém decidir: não passa |\n' +
  '| `docs/operacao/metodo-das-rodadas.md`:77 | *"falta uma decisão nossa"* | outro sentido: quando quem aplica para, e não o que é gatilho |\n' +
  '\n' +
  '**A ADR-075:119 não fica:** a condição das três perguntas dela, *"na rodada que escrever o 7a"*,\n' +
  'passa no teste novo, e ela ganha emenda nesta data, com a linha 143 do razão. O corpo fica como\n' +
  'está.\n';

const emenda075 =
  '\n## Emenda de ' + data + ', S-11 — as três perguntas ganham gatilho\n\n' +
  'A seção de gatilhos acima diz que as três perguntas não são gatilhos, porque *"a condição das três\n' +
  'é decisão nossa"* (:119), pelo teste que o `README.md` das decisões tinha. Desde a S-11 o teste\n' +
  'pergunta *"isto acontece mesmo que ninguém se lembre desta dívida?"* (ADR-072, emenda desta data),\n' +
  'e a condição das três — *"elas se respondem na rodada que escrever o 7a"* (:121 e :122) — passa: o 7a\n' +
  'vem logo depois do marco 3 (emenda de 17/11/2026, acima). É a mesma forma da linha 139 do razão.\n' +
  '\n' +
  '**Gatilho escrito:** a primeira rodada que desenhar o 7a. Aí as três perguntas da seção *"Perguntas\n' +
  'que esta decisão não responde"* — o recorte da §1, o provedor e o número, e o custo do canal — se\n' +
  'respondem numa ADR, antes do primeiro código do 7a, ou se recusam por escrito.\n';

const emenda084 =
  '\n## Emenda de ' + data + ', S-11 — a fonte entre aspas e a busca no repositório inteiro\n\n' +
  'Nas cinco rodadas seguidas da R-19 à I-1, as versões paradas e os consertos no lugar caíram quase\n' +
  'todos em dois motivos, registrados no `RELATORIO.md` de cada uma: frase escrita sem a fonte aberta,\n' +
  'e busca de frase antiga que não cobria o repositório. O `escrever-rodada.md` ganha as regras 19 (a\n' +
  'fonte entre aspas), 20 (os gatilhos que a rodada pode disparar) e 21 (o número que resume uma lista),\n' +
  'e a 13 e a 15 crescem; o `revisor-de-pacote` ganha um item por regra nova, e o script da rodada\n' +
  'confere que toda regra tem item; o `revisor-de-diff` busca no repositório inteiro; e o\n' +
  '`aplicar-rodada.md` escreve o conserto no lugar, que quatro rodadas já faziam. O corpo fica como está.\n';

const trocas = {
  [M + 'escrever-rodada.md']: [
    [regra13Antes, regra13Depois],
    [regra15Antes, regra15Depois],
    ['    as distinguia, e a primeira foi aplicada.\n', '    as distinguia, e a primeira foi aplicada.\n' + regrasNovas],
  ],
  ['.claude/agents/revisor-de-pacote.md']: [
    [item6Antes, item6Depois],
    [item19Antes, item19Depois],
    ['    pasta, diz o nome inteiro desta versão, e manda parar se sair outro?\n',
     '    pasta, diz o nome inteiro desta versão, e manda parar se sair outro?\n' + itensNovos],
  ],
  [M + 'aplicar-rodada.md']: [
    [passo5Antes, passo5Depois],
  ],
  [dir + '/README.md']: [
    [testeAntes, testeDepois],
    ['**Então cada item é uma condição que o mundo cumpre** — uma rota que nasce, um serviço que\n' +
     'ganha código, um volume que chega, uma pessoa que pergunta. **Duas coisas não entram ali:**\n',
     '**Então cada item é uma condição que chega sozinha** — porque o mundo a traz, ou o caminho do\n' +
     'produto: uma rota que nasce, um serviço que ganha código, um volume que chega, uma pessoa que\n' +
     'pergunta. **Duas coisas não entram ali:**\n'],
    ['- **condição que depende de nós decidirmos.** São **duas espécies**',
     '- **condição que só chega se nós a decidirmos por causa da dívida.** São **duas espécies**'],
    ['· **emendada** (25/11/2026: o auditor de marco) |',
     '· **emendada** (25/11/2026: o auditor de marco) · **emendada** (' + data + ': a fonte entre aspas e a busca no repositório inteiro) |'],
    ['| 075 | O pedido nasce no canal, e o 7a vem antes do marco 3 | ✅ aceita · **emendada** (17/11/2026: a primeira porta passa a ser o painel — ADR-083) |',
     '| 075 | O pedido nasce no canal, e o 7a vem antes do marco 3 | ✅ aceita · **emendada** (17/11/2026: a primeira porta passa a ser o painel — ADR-083) · **emendada** (' + data + ': as três perguntas ganham gatilho — S-11) |'],
    ['· **emendada** (22/11/2026: a pasta das rodadas fica fora das contas) |',
     '· **emendada** (22/11/2026: a pasta das rodadas fica fora das contas) · **emendada** (' + data + ': o teste de uma linha pergunta se a condição chega sozinha) |'],
  ],
  [a075]: [
    ['- **Status:** aceita · **emendada em 17/11/2026**: a primeira porta passa a ser o painel (ADR-083)\n',
     '- **Status:** aceita · **emendada em 17/11/2026**: a primeira porta passa a ser o painel (ADR-083) · **emendada em ' + data + '**: as três perguntas ganham gatilho (S-11)\n'],
  ],
  ['.claude/agents/revisor-de-diff.md']: [
    ['12. **As frases que a mudança deixa falsas** (`escrever-rodada.md`, regra 15). Procure você mesmo,\n' +
     '    com `Grep`, em `docs/`, `contracts/`, `CLAUDE.md` e `.claude/`, o que o código novo contradiz:\n' +
     '    "não existe rota", "não tem produtor", a contagem de rotas, o nome antigo.\n',
     '12. **As frases que a mudança deixa falsas** (`escrever-rodada.md`, regra 15). Procure você mesmo,\n' +
     '    com `Grep`, no repositório inteiro — `.sh`, `.example`, `.yml`, javadoc e comentário também —\n' +
     '    e por fragmentos de até três palavras, porque a frase pode estar quebrada em duas linhas, o que\n' +
     '    o código novo contradiz: "não existe rota", "não tem produtor", a contagem de rotas, o nome antigo.\n'],
  ],
  [a084]: [
    ['· **emendada em 25/11/2026**: o auditor de marco (S-10)\n',
     '· **emendada em 25/11/2026**: o auditor de marco (S-10) · **emendada em ' + data + '**: a fonte entre aspas e a busca no repositório inteiro (S-11)\n'],
  ],
  [SC + 'catalog-service/src/main/java/com/deliveryplatform/catalog/config/SecurityConfig.java']: [
    [' * <p><b>Este serviço não tem rota pública nenhuma.</b> Tudo exige vínculo, e\n' +
     ' * {@code /actuator/health} é a única exceção — probe de contêiner não carrega\n' +
     ' * credencial. O cardápio <i>público</i>, que um dia será aberto, é do marco 7 e\n' +
     ' * vai precisar de uma decisão própria; até lá não existe rota sem token aqui.\n',
     ' * <p><b>Este serviço não tem rota pública nenhuma.</b> Tudo exige vínculo, com duas\n' +
     ' * exceções: o {@code /actuator/health} — probe de contêiner não carrega credencial — e\n' +
     ' * a documentação, quando a propriedade a abre (ADR-050). O cardápio <i>público</i>,\n' +
     ' * que um dia será aberto, é do marco 7 e vai precisar de uma decisão própria; até\n' +
     ' * lá, fora essas duas, não existe rota sem token aqui.\n'],
    [' * vira 401, e a resposta chegaria ao cliente como "não autenticado" (medido no\n' +
     ' * {@code identity}, na M3 da I-1). O 403 da autorização não passa por ali: sai do\n',
     ' * vira 401, e a resposta chegaria ao cliente como "não autenticado" (medido no\n' +
     ' * {@code identity}, sem token, na M3 da I-1; com token, não foi medido). O 403 da\n' +
     ' * autorização não passa por ali: sai do\n'],
  ],
  [SC + 'merchant-service/src/main/java/com/deliveryplatform/merchant/config/SecurityConfig.java']: [
    [' * <p><b>Este serviço não tem rota pública nenhuma</b>, e a diferença para o\n' +
     ' * {@code identity} é a razão de ser dos dois: lá havia o nó de precisar emitir o\n' +
     ' * primeiro token sem ter token; aqui não há nó nenhum. Tudo exige vínculo, e\n' +
     ' * {@code /actuator/health} é a única exceção — probe de contêiner não carrega\n' +
     ' * credencial.\n',
     ' * <p><b>Este serviço tem uma rota pública só, a leitura do convite</b> —\n' +
     ' * {@code GET /api/v1/convites/*}, de quem ainda não tem sessão (ADR-069 §2) —, e a\n' +
     ' * diferença para o {@code identity} é a razão de ser dos dois: lá havia o nó de\n' +
     ' * precisar emitir o primeiro token sem ter token; aqui não há nó nenhum. O resto\n' +
     ' * exige token, com duas exceções a mais: o {@code /actuator/health} — probe de\n' +
     ' * contêiner não carrega credencial — e a documentação, quando a propriedade a abre\n' +
     ' * (ADR-050).\n'],
  ],
  [a072]: [
    ['· **emendada em 22/11/2026**: a pasta das rodadas fica fora das contas (S-7)\n',
     '· **emendada em 22/11/2026**: a pasta das rodadas fica fora das contas (S-7) · **emendada em ' + data + '**: o teste de uma linha pergunta se a condição chega sozinha (S-11)\n'],
  ],
};

const saida = {};
for (const [f, lista] of Object.entries(trocas)) {
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('\r\n')) throw new Error(f + ': CRLF');
  for (const [a, b] of lista) {
    const k = s.split(a).length - 1;
    if (k !== 1) throw new Error(`${f}: "${a.slice(0, 70)}" ocorre ${k} vez(es)`);
    s = s.replace(a, () => b);
  }
  if (f === a072) s = s.replace(/\n*$/, '\n') + emenda072;
  if (f === a075) s = s.replace(/\n*$/, '\n') + emenda075;
  if (f === a084) s = s.replace(/\n*$/, '\n') + emenda084;
  saida[f] = s;
}

// o razão: a linha 143, das três perguntas da ADR-075, e o cabeçalho — o recorte, as vindas, as que
// contam e as numeradas sobem 1.
let d = fs.readFileSync('docs/dividas.md', 'utf8');
if (d.includes('\r\n')) throw new Error('CRLF no razão');
const uma = (re, rotulo) => {
  const m = d.match(new RegExp(re.source, re.flags + 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length} ocorrência(s)`);
  return d.match(re);
};
const m3 = uma(/\. Este arquivo é/, 'fim da frase da linha 3');
d = d.replace(m3[0], () => ', e na S-11, sobre `' + commit + '` mais as emendas de ' + data + ' às ADRs 072 e 075. Este arquivo é');
const mc = uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a frase da conta');
d = d.replace(mc[0], () => 'A conta, em ' + data + ', na S-11:');

const g075 = emenda075.split('**Gatilho escrito:** ')[1].replace(/\s*\n\s*/g, ' ').trim()
  .replace(/\*"([^"]*)"\*/g, '"$1"');
const l143 = '| 143 | ADR-075, emenda de ' + data + ' | *"**Gatilho escrito:** ' + g075 + '"* ' +
  '| nenhuma rodada desenhou o 7a: nenhuma ADR tem o 7a no título, e o `conversation-service` tem só a classe de aplicação. **Reverifica com:** ' +
  '`grep -l "^# .*7a" docs/architecture/decisions/*.md` e `find backend/services/conversation-service/src/main -name "*.java"` — medido em ' + data + ', na S-11: vazio, e um arquivo; com `"^# .*canal"`, o primeiro acha três, a ADR-075 entre elas ' +
  '| as três perguntas respondidas numa ADR, ou recusadas por escrito |';
if ((l143.match(/\|/g) || []).length !== 6) throw new Error('a linha 143 não tem seis barras');
const l142 = d.split('\n').filter((l) => l.startsWith('| 142 | '));
if (l142.length !== 1) throw new Error('linha 142: ' + l142.length);
if (d.split('\n').some((l) => l.startsWith('| 143 | '))) throw new Error('a linha 143 já existe');
d = d.replace(l142[0] + '\n', () => l142[0] + '\n' + l143 + '\n');
const mais1 = (re, rotulo) => {
  const m = uma(re, rotulo);
  d = d.replace(m[0], () => m[0].replace(m[1], String(Number(m[1]) + 1)));
  return Number(m[1]);
};
const r = mais1(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 'o recorte');
const v = mais1(/\| \*\*= linhas da tabela vindas do recorte estreito\*\* \| \*\*(\d+)\*\* \|/, 'as vindas');
const c = mais1(/\| \*\*= linhas da tabela que contam\*\* \| \*\*(\d+)\*\* \|/, 'as que contam');
const mn = uma(/\*\*A tabela tem (\d+) linhas numeradas:\*\* as (\d+) que contam/, 'a frase das numeradas');
if (Number(mn[1]) !== 142) throw new Error('numeradas antes: ' + mn[1] + ', e não 142');
if (Number(mn[2]) !== c) throw new Error('a frase das numeradas diz ' + mn[2] + ' que contam, e a conta diz ' + c);
d = d.replace(mn[0], () => '**A tabela tem 143 linhas numeradas:** as ' + (c + 1) + ' que contam');
saida['docs/dividas.md'] = d;
console.log(`razão: linha 143; recorte ${r} → ${r + 1}; vindas ${v} → ${v + 1}; contam ${c} → ${c + 1}; numeradas 142 → 143`);

// a regra nova não vale se o revisor não a confere: cada regra do escrever-rodada.md tem item.
const er = saida[M + 'escrever-rodada.md'];
const rv = saida['.claude/agents/revisor-de-pacote.md'];
const regras = [...er.matchAll(/^(\d+)\. \*\*/gm)].map((m) => +m[1]);
const conferidas = new Set([...rv.matchAll(/\(regra (\d+)\)/g)].map((m) => +m[1]));
const sem = regras.filter((n) => !conferidas.has(n));
if (sem.length) throw new Error('regra sem item no revisor: ' + sem.join(', '));
console.log(`regras: ${regras.length}, de 1 a ${Math.max(...regras)}; todas com item no revisor`);

for (const [f, s] of Object.entries(saida)) fs.writeFileSync(f, s);
console.log('ok: escrever-rodada.md, revisor-de-pacote.md, aplicar-rodada.md, README das decisões, ADRs 072 e 075, e o razão');
