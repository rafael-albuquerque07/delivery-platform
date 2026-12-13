# T-1 — relatório da aplicação

**Pacote:** `APLICAR-t1-v1-o-400-da-forma-e-um-problemdetail.md` (v1), aplicado em 13/12/2026.
**Commit de partida:** `213735b`. **Commit de código:** `6841b0f`. O commit de documentos leva esta pasta.

Os arquivos desta pasta estão **como rodaram**, isto é, com as trocas do `maos-t1.js` (passo `pacote`)
já feitas. Os originais, como chegaram, ficaram fora do git, em `_to_delete/t1-como-veio/`.

## §0 — o estado

- Só a v1 estava em `t1/`.
- Linha 142 do razão: 1 ocorrência. ADR-089: 0 ocorrências.
- `MethodArgumentNotValidException` nos três `TratadorDeErros`: 0.
- Pipeline do `213735b`: 13 workflows com `success`.
- Razão: 117 · 28 · 142.

## §2 — as medidas

- `override-with-generic-response: false` só aparece no `catalog` (`application.yml:127`) e no `merchant` (`:104`).
- O contrato do `identity` só declara códigos de sucesso: verification-code 202, signup 201, login 200, jwks 200.
- Batem com o que o pacote cita: ADR-064:106-107, ADR-060:166, o javadoc do `TratadorDeErros` do `identity` (:17-18) e o `cliente.ts:17`.
- Os testes da P3 existem. A P2 se confirmou: 7, 3 e 7.

## O `revisor-de-pacote` e as decisões do Rafael

O revisor achou cinco pontos que impediam a aplicação, de A a E. As decisões, tomadas antes do primeiro comando:

- **A frase do 400 da forma** fica sem "obrigatórios": *"confira os campos e tente de novo"*.
  Motivo: a mesma exceção sai de limites também (`@Size`, `@Min`).
- **O CLAUDE.md** fica *"inclusive o 401, que não passa por tratador nenhum, e o 400 de identificador
  malformado, que no `catalog` e no `merchant` sai do `identificadorInvalido` (ADR-089)"*.
  O `identity` não tem `@PathVariable`: medido, 0.
- **O `CadastroDeLojaPage.tsx:49-50` e o `dividas.md:288`:** *"400 sem `detail`"* passa a *"400 com a
  frase do corpo ilegível (ADR-089)"*.
  O mapa é `Map<Modalidade, …>` (`CriarEstabelecimentoRequest:33`), e uma chave desconhecida falha no
  Jackson, ou seja, em `HttpMessageNotReadableException`.
- **O javadoc do `TratadorDeErros` do `catalog`:** "Dez tratadores" passa a "Treze tratadores".
- **A ADR-060:** "A Decisão acima diz" passa a "As Consequências acima dizem". A :166 fica entre a :146 e a :215.
- **A ADR-089:**
  - ADR-042 passa a ADR-037 §7 (:180);
  - saem *"é a rodada seguinte"* e *"o canal do 7a"*.
- **O ponto (E)** — a previsão do razão sem a linha "em arquivo que o git não conhece" da ADR-089 —
  fica só neste relatório.
- **Também só neste relatório:** o javadoc do `TratadorDeErros` do `merchant` (:21-40) diz "Dois
  tratadores" e *"as quatro rotas que existem são leituras"*. O arquivo já tinha 12
  `@ExceptionHandler`, e a T-1 o leva a 14. Já estava errado antes desta rodada, e vai para a rodada do `identity`.

Outros pontos do revisor de pacote, para o relatório:

- `identity` `SecurityConfig:115-119`;
- nenhum critério de `docs/marcos` é afetado;
- `instance` repete a URI;
- outras telas passam a mostrar o `detail` do servidor: `NovoProduto.tsx:148`, `ProdutoAberto.tsx:336` e `:426`, `disponibilidade.ts:80`;
- o `cliente.ts` não menciona o identificador inválido;
- são dois commits, e não uma alteração só;
- as referências de linha ao README em `dividas.md:84` estão velhas.

Todas as trocas feitas na aplicação estão em `maos-t1.js`, em quatro passos:

| Passo | O que troca |
|---|---|
| `pacote` | 3 arquivos, 10 trocas |
| `codigo` | 2 arquivos, 2 trocas |
| `lista` | 1 arquivo, 1 troca (ver o `revisor-de-diff`) |
| `docs` | 2 arquivos, 2 trocas |

## §3 — o vermelho, antes dos tratadores

Os testes do passo `testes` rodaram antes do passo `tratadores`.

| Classe | Testes | Falhas | O que caiu |
|---|---|---|---|
| `CategoriaControllerIT` | 11 | 3 | os três casos novos: `Response header 'Content-Type'=[application/json] is not compatible with [application/problem+json]` |
| `CriarEstabelecimentoIT` | 12 | 3 | os três casos novos, com a mesma linha |
| `AutenticacaoIT` | 11 | 2 | os dois casos novos. O corpo era `{"timestamp":…,"status":400,"error":"Bad Request","path":"/api/v1/auth/login"}`, sem `detail` |

Os casos antigos continuaram verdes.

## §4 — o verde

Depois dos tratadores: 11/0, 12/0, 11/0.

## As mutações (regra 16)

As previsões foram escritas antes, em arquivo:

- **M1, `catalog`:** apagar `problema.setProperty("campos", campos);`. No `CategoriaControllerIT` cai só `o_400_da_forma_nomeia_os_campos_sem_o_valor`.
- **M2, `merchant`:** apagar o método `corpoIlegivel`, com o javadoc. No `CriarEstabelecimentoIT` cai só `json_quebrado_e_400_com_frase_fixa`.
- **M3, `identity`:** trocar `.map(FieldError::getField)` por `.map(erro -> String.valueOf(erro.getRejectedValue()))`. No `AutenticacaoIT` cai só `o_400_da_forma_nomeia_os_campos_sem_o_valor`.

O que saiu: as três como previstas.

- Na M2, o `grep` do método deu 0 antes de rodar.
- Na M3, `campos` saiu `["null"]` no lugar de `["senha"]`.

Cada arquivo foi restaurado da cópia, e o `diff -q` saiu vazio nos três.

## §5 — as suítes inteiras

| Serviço | Antes | Depois | Falhas |
|---|---|---|---|
| `catalog` | 398 | 401 | 0 |
| `merchant` | 516 | 519 | 0 |
| `identity` | 107 | 109 | 0 |

São +3, +3 e +2, como o pacote previa. O `ContratoOpenApiIT` passou nos três: o contrato não mudou.

Os testes do front **não rodaram nesta máquina**. Os dois arquivos do front só mudaram em comentário,
e a pipeline os confere.

## O `revisor-de-diff`

**Um ponto impedia o commit:** o javadoc do `catalog` dizia "Treze", e a lista `<ul>` só tinha os dez
de antes. O Rafael decidiu três `<li>`, um por exceção, com o texto dele. Isso é o passo `lista` do `maos-t1.js`:

- `MethodArgumentNotValidException` → 400, com a lista dos `campos` (T-1, ADR-089);
- `HttpMessageNotReadableException` → 400 (T-1, ADR-089);
- `MethodArgumentTypeMismatchException` → 400 (T-1, ADR-089).

**Ficam só neste relatório:**

1. **O `doesNotContain` dos casos da forma não prova o "sem o valor".**
   - No `merchant`, o campo recusado é `identificacao.nome` com `"   "`.
   - No `identity`, o recusado é `senha` ausente.
   - Nos dois, o `doesNotContain` olha valores que não foram recusados.
   - No `catalog`, não há asserção de ausência.
   - Quem prova é a igualdade exata de `campos`, que é o que derrubou a M3.
   - Só um valor reconhecível recusado provaria a ausência — por exemplo, um `@Size` estourado.
   - O código de produção está certo: usa só `FieldError::getField`.
2. **O `doesNotContain` do JSON quebrado provavelmente passaria sem o tratador.** O Jackson já esconde
   o trecho de origem na mensagem do conversor. Quem prova o tratador nesses casos é a frase e o
   `Content-Type`, e a M2 caiu por eles.
3. **O `AutenticacaoIT` não confere o `Content-Type`** nos casos novos. O `catalog` e o `merchant` conferem.
4. **Três javadocs dizem um pouco mais ou um pouco menos do que o código faz:**
   - o `corpoForaDaForma`, nos três serviços, não diz "fora do limite";
   - o do `catalog` cita telefone, documento e senha, que nenhuma rota do `catalog` recebe;
   - o `identificadorInvalido` do `merchant` cita "o produto", e o `merchant` não tem produto.
5. **`frontend/src/paginas/CadastroDeLojaPage.test.tsx:189`** (*"A6 · o 400 sem detail mostra a mensagem
   do cliente"*) não ficou falso: o cliente ainda trata corpo sem `detail`, que é o caso do gateway e do
   `/error`. Mas o caso descrito deixou de vir do `merchant`.
6. **O javadoc "Dois tratadores" do `merchant`:** fora por decisão do Rafael.

**O que o revisor conferiu sem achado:**

- **Nenhum valor recebido sai na resposta:**
  - o `detail` é fixo;
  - `campos` leva só nomes, sem repetidos e ordenados;
  - não há `getMessage()` novo nem log novo.
- **O login e a ADR-037 §7:** `campos:["senha"]` depende só do que o cliente mandou. Não distingue
  conta existente, e as duas recusas de credencial seguem um 401 com o mesmo corpo.
- **O contrato:** nenhum `contracts/openapi/*.json` mudou, e não há `@ResponseStatus`.

## O razão

| | Antes | Depois |
|---|---|---|
| recorte estreito | 117 | **118** |
| segunda passada | 28 | 28 |
| linhas numeradas | 142 | 142 |

Depois de rodar o script, a linha "em arquivo que o git não conhece" mostra a ADR-089 (1) e os três
`frontend/.tsbuild/` até o `git add`. Esse é o ponto (E).

## A regra 15

- **O primeiro `grep`** achou doze linhas, como o pacote previa:
  - ADR-026:222, ADR-037:23, ADR-060:166 e :267, ADR-064:106 e :153, ADR-089:8, :24 e :26;
  - os `SecurityConfig` do `identity` (:38) e do `merchant` (:49);
  - o `CLAUDE.md:438`.

  Nenhuma afirma o 400 do padrão como valendo.
- **O segundo** achou cinco arquivos: a ADR-064, a ADR-089 e os três `TratadorDeErros`.

## O commit de documentos

São **seis** arquivos fora desta pasta, e não os cinco do pacote: a ADR-089, a ADR-060, a ADR-064, o
índice, o `docs/dividas.md` e o `CLAUDE.md`. O sexto vem da decisão do Rafael.
