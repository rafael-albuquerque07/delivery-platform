# I-1 — relatório da aplicação

**Pacote:** `APLICAR-i1-v3-o-identity-declara-as-recusas.md` (v3), aplicado em 13/12/2026.
**Commit de partida:** `9e86b22` (a T-1). **Commit de código:** `e09874f`. O commit de documentos leva esta pasta.

Os arquivos desta pasta estão **como rodaram**, isto é, com as trocas do passo `pacote` do
`maos-i1.js` já feitas: o `aplica-i1-docs.js` recebe também o commit de código, e o comando da §10 o
passa. Os quatro arquivos Java e o `aplica-i1-codigo.js` estão como vieram. Os originais da v3 ficaram
fora do git, em `_to_delete/i1-como-veio-v3/`, e os da v1 em `_to_delete/i1-como-veio/`.

## A v1, parada

O `revisor-de-pacote` achou três pontos que impediam a aplicação, e o Rafael pediu a reescrita nos três:

- **A1:** faltava `override-with-generic-response: false` no `identity` (ADR-053:58-61, ADR-039:155-156).
- **A2:** o comentário do `SecurityConfig` do `identity` (:115-119) tinha ficado falso com a ADR-089, e
  o conserto ficava adiado por causa da linha 24 do razão (ADR-050:42).
- **A3:** a linha 29 do razão, o gatilho da ADR-053:151, não era tratada.

A v1 não escreveu nada. A v2 não chegou a esta máquina.

## §0

- `main` em `9e86b22`; só a v3 em `i1/`.
- Controles: linha 142 = 1; ADR-089 = 1; `ContratoDeErrosIT` no `identity` = 0; linha 24 = 1, na seção "Não".
- Os treze workflows com `success`.
- Razão: 118 · 28 · 142.

## §2

Tudo como o pacote previa:

- as quatro operações do `identity`, cada uma só com o código de sucesso; `generica=1`;
- 14 `@ExceptionHandler(` no `merchant`, e uma linha cada para o "Dois tratadores" e para o javadoc solto da ADR-080;
- uma linha para o "dispatch de erro não é refiltrado";
- os sete `doesNotContain`;
- o telefone `11911110008`: 0;
- `p5=1`, e o controle acha o `TratadorDeErros` do `identity`;
- as linhas da P12 e da P13: o `CadastroController` é de 14/09/2026 (`a9e287e`), e a ADR-053 é de 06/10/2026 (`e1a38ba`);
- o `DELIVERY_DOCS_ABERTAS` aparece duas vezes no compose, no `merchant` e no `catalog`, e nenhuma no `identity`;
- as frases da P14.

## O `revisor-de-pacote` da v3 e as decisões do Rafael

O revisor confirmou que a v3 resolve A1, A2 e A3. Achou três pontos que impediam a aplicação, e o
Rafael decidiu corrigir os três aqui. As trocas estão no `maos-i1.js`:

| Achado | O que era | O que se fez |
|---|---|---|
| 1 | Abrir a documentação do `identity` deixava falsas quatro frases que o pacote não trocava: `como-subir-local.md`:283 e :288, `.env.example`:35 e `scripts/subir-local.sh`:161-162 | Os textos do Rafael, no passo `docs`. O commit de documentos passa de 8 para 10 arquivos |
| 2 | O javadoc do `SecurityConfig` do `merchant` (:35-39) tinha a mesma frase que a A2 consertou no `identity` (o 400 por JSON malformado indo ao `/error`). O do `catalog` (:35-37) usava o 403 como exemplo do `/error` | Os textos do Rafael, nos dois, no passo `javadocs`. O commit de código passa de 20 para 22 arquivos. Abrir esses dois arquivos não dispara nenhuma linha do razão |
| 3 | A linha 24 nova citava como "pago por" o `HEAD~1`, que é o `9e86b22` da T-1 e não contém a propriedade | O script de documentos passa a receber o commit de código, e a linha 24 cita `e09874f` |

**Só para o relatório**, do revisor:

- A ADR-053 diz *"nos dois serviços"* (:60, :99) e *"Os dois contratos congelados"* (:115). É corpo
  datado. Nem o `Status:` dela nem a linha 29 do razão apontam para a emenda da ADR-089, que é onde a
  I-1 diz por que a linha 29 não disparou.
- A ADR-050 §1:40 diz que o `identity` *"libera `/api/v1/auth/**` inteiro"*, e a cadeia libera três
  rotas exatas. A consequência negativa (:126-130) diz que *"o `identity` entra de graça"*, e essa é a
  linha 25 do razão. As duas são corpo datado, e a emenda não as toca.
- A linha 24 nova afirma *"medido … `1`"* sem comando na §10. Medi aqui:
  `grep -c "DELIVERY_DOCS_ABERTAS" backend/services/identity-service/src/main/resources/application.yml` dá `1`.
- Falta um ponto antes de `**Reverifica com:**` na linha 24 nova. A linha 97 tem o mesmo defeito.
- A P15 se apoia no "revisor da v1". O revisor da v3 conferiu com `grep` em `docs/marcos` e não achou nada.
- O javadoc do `SecurityConfig` do `catalog` era o exemplo do 403. Foi trocado pelo achado 2.
- O `identity` passa de sete para dez classes com contexto próprio, abaixo do teto de 16. As três suítes levaram 560 s juntas.

## §3 — o vermelho

| Classe | Testes | Falhas | O que caiu |
|---|---|---|---|
| `ContratoDeErrosIT` | 6 | 4 | as quatro provocações, todas na segunda asserção: *"o contrato não declara 400 em POST /api/v1/auth/verification-code"* (o contrato tinha `["202"]`), *"… 400 em POST /api/v1/auth/signup"* (`["201"]`), *"… 400 em POST /api/v1/auth/login"* (`["200"]`) e *"… 401 em POST /api/v1/auth/login"* (`["200"]`) |
| `DocumentacaoAbertaIT` | 3 | 2 | o documento e a página: `Status expected:<200 OK> but was:<401 UNAUTHORIZED>` |
| `DocumentacaoFechadaIT` | 2 | 0 | — |
| `AutenticacaoIT` | 11 | 0 | — |
| `CadastroIT` | 9 | 0 | — |
| `RotasPublicasIT` | 6 | 0 | — |
| `CategoriaControllerIT` | 11 | 0 | — |
| `CriarEstabelecimentoIT` | 12 | 0 | — |

- Nenhuma provocação caiu na primeira asserção.
- O 415 veio 415.
- O `o_valor_recusado_nao_volta_no_corpo` e o `corpo_que_nao_e_json_e_415_e_nao_401` nasceram verdes.

## §4 — o contrato

O `git diff --stat contracts/` deu só o `identity-service.json`, com 15 inserções e 3 remoções. As três
remoções são as descrições genéricas do sucesso ("Accepted", "Created" e "OK"), trocadas pelas novas.
Nenhum `schema` saiu, e os `components` não mudaram.

O `node`:

```
post /api/v1/auth/verification-code 202 400
post /api/v1/auth/signup 201+corpo 400
post /api/v1/auth/login 200+corpo 400 401
get /.well-known/jwks.json 200+corpo
```

O `ContratoDeErrosIT` e o `ContratoOpenApiIT` ficaram verdes.

## §4b — a segurança

A cadeia mantém as sete regras de antes, na mesma ordem, com `rotas.` na frente: o dispatch de erro,
o login, o código de verificação, o cadastro, o JWKS, o health e o `anyRequest`. O `if (docs.abertas())`
vem antes do `anyRequest`.

As quatro classes ficaram verdes: `DocumentacaoAbertaIT`, `DocumentacaoFechadaIT`, `RotasPublicasIT` e `ContratoOpenApiIT`.

## §5 — o front

Na primeira execução da cadeia, o `npm test` caiu num caso só: o `PainelPage.test.tsx`, *"A1 · a seção
Equipe só aparece na loja em que se tem GERENCIAR_EQUIPE"*, com `TypeError: Cannot read properties of
undefined (reading 'then')` em `src/api/useRecurso.ts:69`. **A rodada não toca esse arquivo**; até ali,
o único arquivo do front alterado era o `identity.ts` gerado.

- O arquivo sozinho passou 17/17.
- A suíte inteira, logo depois, passou 216/216.
- Os seis passos, rodados de novo em ordem, passaram todos: format, lint, `tipos:conferir`, typecheck, 216 testes e build.

**É intermitente**, e fica registrado assim.

O `identity.ts` só acrescentou: 31 inserções e 3 remoções, e as remoções são as três descrições.

## §6 — os javadocs

O script imprimiu:

```
catalog-service: 13 anotadas, 13 na lista
merchant-service: 14 anotadas, 14 na lista
```

O `prettier --check` do `CadastroDeLojaPage.test.tsx` passou. Depois disso rodou o passo `javadocs` do
`maos-i1.js`, com 2 arquivos e 2 trocas.

## §7 — as mutações

As previsões foram escritas antes, em arquivo:

| Mutação | Previsão | O que saiu |
|---|---|---|
| M1 — apagar o 401 do login no contrato | cai só `POST /api/v1/auth/login 401` | caiu só *"POST /api/v1/auth/login 401 — telefone sem conta (ADR-037 §7)"* |
| M2 — 409 no cadastro | cai só o `nada_declarado_sem_provocacao` | caiu só *"todo código de erro do contrato tem provocação — o contrato não incha"* |
| M3 — apagar a linha do dispatch de erro | cai só o `corpo_que_nao_e_json_e_415_e_nao_401`, com 401; o do 400 fica verde | caiu só ele: `expected: 415 UNSUPPORTED_MEDIA_TYPE but was: 401 UNAUTHORIZED`. O `login_liberado_…` ficou verde |
| M4 — `getRejectedValue` no lugar do nome | caem dois | caíram `o_400_da_forma_nomeia_os_campos_sem_o_valor` (`["null"]` no lugar de `["senha"]`) e `o_valor_recusado_nao_volta_no_corpo` (o nome na lista no lugar de `["nome"]`) |
| M5 — apagar o `if (docs.abertas())` | caem os dois da aberta, com 401 | caíram os dois, com `200 OK` esperado e `401 UNAUTHORIZED` recebido. O `o_resto_continua_fechado` ficou verde |

Cada arquivo foi restaurado da cópia, e o `diff -q` saiu vazio nas cinco.

O Gradle apaga os relatórios XML a cada execução, e a primeira passada perdeu os nomes dos casos de
M1 a M4. As contagens dela batiam. As cinco rodaram de novo guardando os relatórios, e a tabela acima
é dessa segunda passada.

## §8 — as suítes inteiras

| Serviço | Antes | Depois | Falhas |
|---|---|---|---|
| `identity` | 109 | **122** | 0 |
| `merchant` | 519 | 519 | 0 |
| `catalog` | 401 | 401 | 0 |

O `ContratoOpenApiIT` dos três está entre os verdes. As três suítes levaram 560 s.

## O `revisor-de-diff`

**Nada impede o commit.** São 22 arquivos: os 20 do pacote mais os dois `SecurityConfig` do achado 2.

**Só para o relatório:**

1. **O parêntese do texto novo do `catalog` não está provado.** O `SecurityConfig` diz *"(medido no
   `identity`, na M3 da I-1)"*. A M3 mediu o 415 numa rota **sem token**, e o `catalog` não tem rota pública.
   - Não está medido se o dispatch de erro de uma requisição **autenticada** perde o contexto e vira 401.
   - Nenhum teste do `merchant` nem do `catalog` provoca 415.
   - O texto do `merchant` faz a mesma afirmação geral, sem citar medição, e ela já existia antes da I-1.
   - **O texto é do Rafael, e fica como ele escreveu.** A outra metade é verdadeira: no `catalog`,
     `AcessoNegado` e `AutorizacaoIndisponivel` saem 403 do tratador.
2. **Uma frase falsa antiga, no arquivo que o diff abre:** `merchant/config/SecurityConfig.java:29` diz
   *"Este serviço não tem rota pública nenhuma"*, e a :90 libera `GET /api/v1/convites/*` (ADR-069 §2).
   Não vem do diff.
3. **Duas previsões do pacote erram a conta, por causa das decisões do Rafael:**
   - a segunda busca da regra 15 acha 3 linhas, e não 2;
   - o commit de documentos tem 10 arquivos, e não 8.
4. **Duas frases ficaram menos exatas com a documentação aberta:** o `OpenApiConfig.java`:21-22 do
   `identity` (*"o /v3/api-docs — que é protegido —"*) e o `ContratoOpenApiIT.java`:96 (*"mantém /v3/api-docs
   fora das rotas públicas"*). Valem no padrão (`false`), como no `merchant` e no `catalog`.
5. **O `DocumentacaoAbertaIT`:21 cita a "ADR-050, emenda da I-1"**, que só nasce no commit de documentos.
6. **O teste intermitente do front**, já descrito na §5.

O revisor confirmou ainda:

- a cadeia do `identity`;
- a exposição, que é só `/swagger-ui/**`, `/swagger-ui.html` e `/v3/api-docs/**`;
- o comentário novo do `identity`, verdadeiro, medido pela M3;
- que os testes provam o que dizem;
- que as descrições não distinguem quem tem conta;
- que o `identity.ts` só acrescenta;
- os catorze itens do javadoc do `merchant`, com códigos e ADRs;
- os limites citados nos `corpoForaDaForma`.

## §10 — o razão

| | Antes | Depois |
|---|---|---|
| recorte estreito | 118 | 118 |
| segunda passada | 28 | 28 |
| linhas numeradas | 142 | 142 |

A linha 24 está na linha 152 do arquivo, entre o título *"## Sim — disparou, e a dívida foi paga"*
(:125) e o *"## Não"* (:154). Ela cita `a I-1 (\`e09874f\`)`.

## A regra 15

- **O primeiro `grep`** achou três linhas, como previsto: a ADR-089:48, a emenda nova (:83) e a linha 291 do razão.
- **O segundo** achou **três**, e o pacote previa duas:
  - o `identificadorInvalido` do `catalog` (:320);
  - a linha do `merchant` que diz o que a frase dizia (:45);
  - e a terceira, verdadeira: o javadoc novo do `SecurityConfig` do `merchant`, :39, *"O 400 por JSON
    malformado não passa mais por ali"*. Ela vem do texto do Rafael (achado 2).
- **O terceiro** deu `dois=1`.
