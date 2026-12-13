# ADR-089 — O 400 da forma é um `ProblemDetail`: frase para gente, e os campos à parte

- **Status:** aceita
- **Data:** 13/12/2026
- **Rodada:** T-1
- **Relacionada:** ADR-053 (o contrato declara o código que a rota recusa, não o corpo), ADR-055
  (a tela mostra o `detail` como veio), ADR-063 (o erro diz de quem é a culpa), ADR-060 e ADR-064
  (que descreviam o 400 do padrão do Spring — emendadas nesta data), ADR-037 §7 (a recusa
  indistinguível do login), ADR-001 (nenhum módulo compartilhado entre serviços além do
  `value-types`)

## Contexto

Os três serviços com rota — `identity`, `merchant` e `catalog` — tratam as recusas de domínio num
`TratadorDeErros` que devolve `ProblemDetail`. **Três recusas da borda não passavam por eles:**

- o corpo fora da forma do DTO — campo ausente, em branco, nulo —, a
  `MethodArgumentNotValidException` do `@Valid`;
- o corpo que não se lê como o JSON da rota — quebrado, ausente, ou com um valor que não
  converte —, a `HttpMessageNotReadableException`;
- o identificador do endereço que não converte — a loja que não é UUID —, a
  `MethodArgumentTypeMismatchException`.

Quem respondia era o padrão do Spring, com 400 e um corpo de erro próprio dele, sem `detail` em
português. Os testes conferiam só o código. A ADR-064 o registrava — *"O 400 sai sem `detail`, pelo
tratamento padrão do Boot"* —, e a tela, sem `detail`, mostrava a mensagem dela para o código
(ADR-055).

## Decisão

1. **O corpo fora da forma:** 400, `ProblemDetail`, com o `detail` *"confira os campos
   e tente de novo"* e a propriedade **`campos`**: os nomes dos campos recusados, como o DTO os
   nomeia (`identificacao.nome`), em ordem alfabética e sem repetição. **O valor recebido não volta
   nunca** — pode ser telefone, documento ou senha. *Decisão do Rafael, 12/12/2026: os campos numa
   propriedade, e não no `detail`, porque a tela mostra o `detail` como veio, e a Marli leria
   `identificacao.bairro`.*
2. **O corpo que não se lê:** 400, com o `detail` fixo *"não foi possível ler a requisição;
   recarregue a página e tente de novo"*. A mensagem do conversor não sai: ela cita o trecho
   recebido.
3. **O identificador do endereço:** 400, com o `detail` fixo *"o endereço desta requisição tem um
   identificador inválido; recarregue a página"*. **Só no `merchant` e no `catalog`:** o `identity`
   não tem identificador no endereço, e um tratador sem rota que o provoque seria superfície sem
   chamador.
4. **Uma cópia por serviço**, no `TratadorDeErros` de cada um. A ADR-001 não deixa um serviço
   depender de outro módulo além do `value-types`.
5. **O contrato não muda.** O código já era 400. No `catalog` e no `merchant`, o contrato já o
   declara nas rotas onde o `ContratoDeErrosIT` o provoca; e o contrato não declara corpo de erro
   (ADR-053). O `identity` não declara as recusas das rotas dele.

## Consequências

**Positivas**

- As três recusas saem no mesmo formato das outras, e os testes conferem o corpo delas pela primeira
  vez: o tipo `application/problem+json`, o `detail`, os `campos`, e que o valor enviado não volta.
- Quem chama a API sem tela sabe o que corrigir, pela lista de `campos`.

**Negativas**

- **A tela que mostrava a mensagem dela para o 400 sem `detail` passa a mostrar a do servidor.** No
  cadastro da loja, *"A loja não foi cadastrada. Confira os campos e tente de novo."* vira *"confira
  os campos e tente de novo"*.
- **A propriedade `campos` não está no contrato**, porque o contrato não declara corpo de erro. Quem
  a lê se apoia nesta ADR.
- **Três cópias do mesmo código**, uma por serviço — o preço da ADR-001.

## Alternativas consideradas

- **Os campos no `detail`.** Recusada: a tela o mostra como veio, e nomes técnicos de campo iriam à
  frente do comerciante.
- **Ligar os *problem details* do próprio Spring**, uma linha de configuração por serviço. Recusada:
  o `detail` sai em inglês, e a tela o mostra.
- **Estender o `ResponseEntityExceptionHandler`.** Recusada: ele responde a dezenas de exceções do
  MVC com frases em inglês, e tiraria do `TratadorDeErros` a decisão de cada recusa.
- **Uma frase genérica, sem lista.** Recusada: quem chama a API não saberia o que corrigir.

## Gatilho escrito

**Nenhum.** A decisão vale desde já e não espera condição do mundo.
