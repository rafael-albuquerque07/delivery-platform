# T-1 — o 400 da forma é um `ProblemDetail`: frase para gente, e os campos à parte

**O Rafael perguntou em 12/12/2026 se todas as rotas têm validação, banco e erro tratado.** A
medição num clone de `e1e7006` respondeu que sim, com duas ressalvas, e esta rodada paga a
primeira. **Três recusas da borda não passam pelo `TratadorDeErros` de nenhum serviço:**

- o corpo fora da forma do DTO — campo ausente, em branco, nulo — (`MethodArgumentNotValidException`);
- o corpo que não se lê como o JSON da rota (`HttpMessageNotReadableException`);
- o identificador do endereço que não converte, a loja que não é UUID
  (`MethodArgumentTypeMismatchException`).

Quem responde é o padrão do Spring, com 400 e um corpo dele. Os testes conferem só o código.

**O Rafael decidiu em 12/12/2026:**

1. **o formato:** um `ProblemDetail` em cada serviço, com um `detail` para gente — *"confira os campos
   obrigatórios e tente de novo"* — e os nomes dos campos recusados **numa propriedade à parte**,
   `campos`, nunca o valor. *Os campos não vão no `detail` porque a tela o mostra como veio (ADR-055),
   e no cadastro da loja a Marli leria `identificacao.bairro`;*
2. **o escopo:** duas rodadas. **Esta** trata as três recusas nos três serviços, com testes. **A
   seguinte** dá ao `identity` o `ContratoDeErrosIT` e a declaração das recusas no contrato (ADR-053).

**O que esta rodada faz:**

- **o código, testes primeiro:** oito casos novos — três no `catalog`, três no `merchant`, dois no
  `identity` —, rodados **vermelhos** antes dos tratadores; depois os tratadores, e os oito verdes;
  três mutações; as três suítes inteiras;
- **os documentos:** a **ADR-089**, as emendas das ADRs **060** e **064** — que descreviam o 400 do
  padrão do Spring —, o índice, e o cabeçalho do razão.

**Dois commits:** o de código e o de documentos.

⚠ **Rodada de código.** ⚠ **A `metodo-delivery-platform` vale** — o revisor de pacote roda antes do
primeiro comando, e o `revisor-de-diff` antes do commit de código.

⚠ **Esta rodada vem DEPOIS da R-21**, que escreve as linhas 141 e 142 do razão. Ela mesma não
escreve linha nenhuma no razão.

---

## §0 · Antes de tudo

```bash
git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A t1/
ls t1/APLICAR-*.md
echo "== controles (têm de dar 1 e 0):"
grep -c "^| 142 " docs/dividas.md
ls docs/architecture/decisions/ | grep -c "^ADR-089-"
echo "== os três tratadores, antes (têm de dar 0 cada):"
grep -c "MethodArgumentNotValidException" backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/api/error/TratadorDeErros.java
grep -c "MethodArgumentNotValidException" backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant/api/error/TratadorDeErros.java
grep -c "MethodArgumentNotValidException" backend/services/identity-service/src/main/java/com/deliveryplatform/identity/api/error/TratadorDeErros.java
gh run list --repo rafael-albuquerque07/delivery-platform --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
node scripts/razao.mjs
```

- O `main` no commit da R-21 — a linha 142 existe (**`1`**) e a ADR-089 não (**`0`**). **Se não, pare:
  a R-21 não foi aplicada.**
- O `ls t1/APLICAR-*.md` mostra **só** `t1/APLICAR-t1-v1-o-400-da-forma-e-um-problemdetail.md`.
- Os três tratadores sem a exceção (**`0`** cada). No `gh`, os treze workflows, nenhum vermelho.
- **O commit de partida** é o primeiro do `git log`. Depois do commit de código, ele é o `HEAD~1`, e
  é assim que a §7 o passa ao script de documentos.

---

## §1 · As premissas

**Medidas num clone de `e1e7006`, com a R-19 v6, a R-20 v3 e a R-21 v3 aplicadas por cima.** Os
dois scripts rodaram nesse clone: o de código escreveu os oito casos e os tratadores, e cada arquivo
Java passou pelo `javac` sem erro de sintaxe; o de documentos escreveu a ADR-089 e as emendas, e o
razão andou como a §7 prevê. **O clone não compila o projeto nem roda os testes** — a rede dele não
alcança o Gradle —, então **o vermelho, o verde e as mutações só se medem na sua máquina.**

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | Nenhum `TratadorDeErros` trata as três exceções | a busca do §0 |
| P2 | Toda rota com corpo tem `@Valid`: 7 no `catalog`, 3 no `identity`, 7 no `merchant` | contado no clone |
| P3 | O `CategoriaControllerIT`, o `CriarEstabelecimentoIT` e o `AutenticacaoIT` já provocam o 400 da forma e só conferem o código | `nome_em_branco_e_400`; `corpo_sem_identificacao_e_400_antes_do_agregado`; `json_malformado_e_400_e_nao_401` e `campo_ausente_e_400_e_nao_401` |
| P4 | O `identity` não tem identificador no endereço | as quatro rotas: JWKS, login, código de verificação, cadastro |
| P5 | O `catalog` e o `merchant` desligam a resposta genérica do springdoc; o `identity` não, e o contrato dele não lista nenhuma resposta de erro com os três tratadores que já tem, todos sem `@ResponseStatus` | `override-with-generic-response: false` nos dois `application.yml`; `contracts/openapi/identity-service.json` |
| P6 | Os tratadores novos não levam `@ResponseStatus`, como os que existem — o contrato não muda | o `ContratoOpenApiIT` de cada serviço, na §5 |
| P7 | A ADR-064 e a ADR-060 descrevem o 400 da forma como o do padrão do Spring; o javadoc do tratador do `identity` e o comentário do `cliente.ts` também | ADR-064:106–107; ADR-060:166; `TratadorDeErros` do `identity`:17–18; `cliente.ts`:17 |
| P8 | A tela do cadastro da loja mostra a mensagem dela no 400 sem `detail`, e passa a mostrar o `detail` do servidor | `CadastroDeLojaPage.test.tsx`, o caso A6; ADR-055 |

---

## §2 · As medições

```bash
grep -rn "override-with-generic-response" backend/services/*/src/main/resources | cut -c1-120
node -e "const d=require('./contracts/openapi/identity-service.json');for(const[p,o]of Object.entries(d.paths))for(const[m,x]of Object.entries(o))console.log(m,p,Object.keys(x.responses).join(' '))"
sed -n 106,107p docs/architecture/decisions/ADR-064-*.md; sed -n 166p docs/architecture/decisions/ADR-060-*.md
sed -n 17,18p backend/services/identity-service/src/main/java/com/deliveryplatform/identity/api/error/TratadorDeErros.java
sed -n 17p frontend/src/api/cliente.ts
grep -n "void nome_em_branco_e_400\|void corpo_sem_identificacao_e_400\|void json_malformado_e_400\|void campo_ausente_e_400" -r backend/services --include=*IT.java | cut -c1-140
```

- O `false` só no `catalog` e no `merchant`. O contrato do `identity`: as quatro operações, **cada uma
  só com o código de sucesso**. Se aparecer código de erro, pare: a P5 é falsa e o tratador novo
  mudaria o contrato.
- As cinco frases da P7, e os quatro casos da P3.

---

## §3 · Os testes primeiro — o vermelho

```bash
node t1/aplica-t1-codigo.js testes
git diff --stat
cd backend
./gradlew.bat :services:catalog-service:test --tests "*CategoriaControllerIT"
./gradlew.bat :services:merchant-service:test --tests "*CriarEstabelecimentoIT"
./gradlew.bat :services:identity-service:test --tests "*AutenticacaoIT"
cd ..
```

**Leia o script antes de rodar.** No passo `testes` ele só acrescenta os oito casos, nos três
arquivos da P3 — e um `import java.util.Map` no do `merchant`.

| Serviço | Os casos novos | Previsão, antes dos tratadores |
|---|---|---|
| `catalog` | `o_400_da_forma_nomeia_os_campos_sem_o_valor`, `json_quebrado_e_400_com_frase_fixa`, `loja_que_nao_e_uuid_e_400_com_frase_fixa` | os **três vermelhos**, todos no tipo do corpo: o padrão do Spring não responde `application/problem+json` |
| `merchant` | os mesmos três nomes | os **três vermelhos**, no tipo do corpo |
| `identity` | `o_400_da_forma_nomeia_os_campos_sem_o_valor`, `json_quebrado_e_400_com_frase_fixa` | os **dois vermelhos**: o corpo não tem o `detail` |

**Os casos que já existiam nas três classes ficam verdes.** Cole, de cada vermelho, a linha da
asserção que caiu e o que veio: é o formato de hoje, e vai para o relatório.

- ⚠ **Se um caso novo vier vermelho por outro motivo** — não compila, um auxiliar com outra
  assinatura —, ajuste pelo que a classe já usa e diga no relatório.
- ⚠ **Se o vermelho mostrar `application/problem+json` antes dos tratadores**, pare e cole: o padrão
  do Spring Boot está devolvendo `ProblemDetail` por conta própria, e dois tratadores para a mesma
  exceção é decisão que este pacote não tomou.
- ⚠ **Se um caso novo já vier verde**, pare e cole.

---

## §4 · Os tratadores — o verde, e as mutações

```bash
node t1/aplica-t1-codigo.js tratadores
git diff --stat
cd backend
./gradlew.bat :services:catalog-service:test --tests "*CategoriaControllerIT"
./gradlew.bat :services:merchant-service:test --tests "*CriarEstabelecimentoIT"
./gradlew.bat :services:identity-service:test --tests "*AutenticacaoIT"
cd ..
```

No passo `tratadores` o script escreve, no fim de cada `TratadorDeErros`:

| Serviço | Tratadores novos |
|---|---|
| `catalog`, `merchant` | `corpoForaDaForma` (o `detail` e os `campos`), `corpoIlegivel`, `identificadorInvalido` |
| `identity` | `corpoForaDaForma`, `corpoIlegivel` — sem identificador no endereço (P4) |

E troca duas frases: o javadoc do tratador do `identity`, que dizia *"pelo tratamento padrão do Spring
MVC"*, e a linha da tabela do `cliente.ts`, *"corpo malformado — 400 padrão do Spring"*. **As três
classes inteiras verdes.**

**Depois, três mutações**, cada uma com o arquivo **copiado para fora da árvore antes e restaurado da
cópia depois, com `diff` vazio** (regra 16):

| Mutação | Onde | Previsão |
|---|---|---|
| **M1** — os campos não saem | no `TratadorDeErros` do `catalog`, apague a linha `problema.setProperty("campos", campos);` | no `CategoriaControllerIT`, cai **só** o `o_400_da_forma_nomeia_os_campos_sem_o_valor` |
| **M2** — o corpo ilegível volta ao padrão | no `TratadorDeErros` do `merchant`, apague o método `corpoIlegivel` inteiro, com o javadoc | no `CriarEstabelecimentoIT`, cai **só** o `json_quebrado_e_400_com_frase_fixa` |
| **M3** — o valor recebido volta no lugar do nome | no `TratadorDeErros` do `identity`, troque `.map(FieldError::getField)` por `.map(erro -> String.valueOf(erro.getRejectedValue()))` | no `AutenticacaoIT`, cai **só** o `o_400_da_forma_nomeia_os_campos_sem_o_valor` — a lista sai `["null"]`, e não `["senha"]` |

**A previsão de cada mutação vai escrita no relatório antes de ela rodar.** Saiu outro caso do que a
previsão diz: cole, restaure, e diga — não ajuste a previsão depois.

---

## §5 · As três suítes inteiras

```bash
cd backend
./gradlew.bat :services:catalog-service:test
./gradlew.bat :services:merchant-service:test
./gradlew.bat :services:identity-service:test
cd ..
```

**As três verdes**, com **três, três e dois casos a mais** do que tinham — e o `ContratoOpenApiIT` de
cada serviço entre os verdes: **o contrato não mudou** (P6). *Se o `ContratoOpenApiIT` do `identity`
cair, pare e cole a divergência: o tratador novo apareceu no contrato, e a P5 era falsa.*

---

## §6 · O `revisor-de-diff`, e o commit de código

```bash
git status --short
git diff > _to_delete/diff-t1.txt
```

Passe o arquivo e este pacote ao **`revisor-de-diff`**. Achado que impede o commit vai ao Rafael; o
resto, ao relatório. Então **o commit de código**, com os **sete arquivos** — os três tratadores, os
três testes e o `cliente.ts`:

```
fix(erros): o 400 da forma, do corpo ilegível e do identificador sai em ProblemDetail nos três serviços (ADR-089)
```

Confira com `git diff --cached --name-only` antes: **sete linhas**.

---

## §7 · Os documentos — pelo script

```bash
node t1/aplica-t1-docs.js "$(date +%d/%m/%Y)" "$(git rev-parse --short HEAD~1)"
git status --short
node scripts/razao.mjs
```

**Leia o script e a ADR-089 antes de rodar.** O script:

| Arquivo | O que muda |
|---|---|
| `ADR-089-o-400-da-forma-e-um-problemdetail.md` | **nova** |
| ADR-060 | status e emenda: o 400 da forma sai do tratador do serviço |
| ADR-064 | status e emenda: o 400 da forma passa a ter `detail` |
| `README.md` das decisões | as linhas da 060 e da 064, e a linha nova da 089 |
| `docs/dividas.md` | o cabeçalho: a linha 3 e a frase da conta citam a T-1; o recorte sobe **1**; a linha das menções que negam um gatilho cita a ADR-089 e sobe **1** |

**O razão — a previsão**, em diferença sobre o que a R-21 deixou:

| | depois |
|---|---|
| o recorte estreito devolve | **+1** — a seção de gatilhos da ADR-089, que diz *"Nenhum."* |
| menções que negam um gatilho | **+1**, a mesma |
| linhas vindas do recorte, segundos, que contam, numeradas | **iguais** |
| a segunda passada | **igual** |

*Se a fila saiu como prevista: o recorte 117 → 118 na sua máquina, as que negam 15 → 16, e o resto em
62 · +48 · 139 · 142 · 28.* ⚠ **Se qualquer diferença sair outra, pare.**

**A regra 15:**

```bash
grep -rn "padrão do Spring\|tratamento padrão" docs backend frontend/src CLAUDE.md --include=*.md --include=*.java --include=*.ts --exclude-dir=rodadas --exclude-dir=node_modules | cut -c1-140
grep -rln "MethodArgumentNotValidException" docs backend --include=*.md --include=*.java --exclude-dir=rodadas
```

- O primeiro acha **doze linhas**, medido no clone, e nenhuma afirma o 400 do padrão como valendo:
  - a ADR-064:106 e a ADR-060:166, no corpo, que as emendas respondem;
  - a emenda nova de cada uma e três linhas da ADR-089 (:8, :24, :26), que as citam para dizer que
    mudaram;
  - cinco de outro sentido: ADR-026:222 (o intervalo da fila), ADR-037:23 (a cadeia de segurança), os
    `SecurityConfig` do `identity` e do `merchant`, e o `CLAUDE.md`:438 (o CORS).
  - *O javadoc do tratador do `identity` e o `cliente.ts` saíram da busca: a §4 os trocou.*
- O segundo acha **cinco arquivos**: a ADR-064, a ADR-089 e os três `TratadorDeErros`.

⚠ **Nenhum texto novo usa as formas da segunda passada.**

---

## §8 · O relatório e o commit de documentos

**O relatório:** o §0, com o commit de partida; as saídas da §2; **o vermelho de cada caso novo, com
a linha que caiu**; o verde; cada mutação com a previsão escrita antes e o que saiu; as três suítes,
em testes antes e depois; a resposta do `revisor-de-diff`; o razão antes e depois; a regra 15.

**O passo 12:** a pasta `docs/rodadas/T-1/`, com o pacote, os dois scripts, a ADR-089 como veio e o
`RELATORIO.md`, e as duas conferências de caminho de máquina e de token.

**O commit de documentos:**

```
docs: a ADR-089, e as emendas das ADRs 060 e 064 sobre o 400 da forma
```

Confira com `git diff --cached --name-only` — **cinco linhas fora de `docs/rodadas/T-1/`**: a
ADR-089, a 060, a 064, o índice e o `docs/dividas.md`. E `git push`. A pasta `t1/` vai para
`_to_delete/t1-aplicada`.

**Depois do push, a pipeline:** o `catalog-service`, o `merchant-service`, o `identity-service`, o
`frontend` e o `security` têm de ficar verdes.
