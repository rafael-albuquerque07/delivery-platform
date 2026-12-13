# ADR-089 — O 400 da forma é um `ProblemDetail`: frase para gente, e os campos à parte

- **Status:** aceita · **emendada em 13/12/2026**: o `identity` declara as recusas (I-1)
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

## Emenda de 13/12/2026, I-1 — o `identity` declara as recusas

O item 5 da Decisão diz que *"O `identity` não declara as recusas das rotas dele"*. Desde a I-1,
as três rotas do `identity` que recusam declaram as recusas no contrato — o código de verificação
e o cadastro, 400; o login, 400 e 401 —, e o `ContratoDeErrosIT` dele prova as duas direções, como
o do `catalog` e o do `merchant` (ADR-053). O JWKS não recusa nada, e não declara nada. O corpo
fica como está.

**A chave vem junto.** A ADR-053 §1 desliga a resposta genérica do springdoc —
`springdoc.override-with-generic-response: false` — *"nos dois serviços, com o motivo no YAML"*, e
a declaração na rota depende dela: ligada, um `@ResponseStatus` posto num tratador penduraria a
resposta em todas as operações. O `identity` passa a ter a chave, com o mesmo motivo no YAML.

**A linha 29 do razão não dispara.** Ela espera, pela ADR-053:151, *"O primeiro serviço **sem** rota
autenticada, ou com um esquema de erro diferente — o `conversation`, que recebe webhook com
assinatura no corpo e não token"*. O `identity` já era um serviço sem rota autenticada quando a
ADR-053 foi escrita — o `CadastroController` é de 14/09/2026, e ela de 06/10/2026 —, e a I-1 mostra
que a pergunta dele é a mesma dos outros dois: as recusas são códigos de status, declaradas na rota
e provadas pelo teste. O que a ADR-053 não responde — a recusa de um webhook com assinatura no
corpo — continua esperando o `conversation`.
