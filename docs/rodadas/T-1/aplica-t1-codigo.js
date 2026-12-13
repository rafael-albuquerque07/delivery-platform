// T-1 — roda da raiz do repositório, em dois passos:
//   node t1/aplica-t1-codigo.js testes       → só os oito casos novos (o vermelho)
//   node t1/aplica-t1-codigo.js tratadores   → os tratadores, o javadoc do identity e o comentário do cliente.ts
// Cada trecho antigo tem de ocorrer exatamente uma vez; se um falhar, nada é escrito.
const fs = require('fs');
const passo = process.argv[2];
if (passo !== 'testes' && passo !== 'tratadores') throw new Error('passe "testes" ou "tratadores"');

const S = 'backend/services';
const CAT = S + '/catalog-service/src';
const MER = S + '/merchant-service/src';
const IDE = S + '/identity-service/src';

const FRASE_FORMA = 'confira os campos e tente de novo';
const FRASE_ILEGIVEL = 'não foi possível ler a requisição; recarregue a página e tente de novo';
const FRASE_ID = 'o endereço desta requisição tem um identificador inválido; recarregue a página';

// ── os testes ─────────────────────────────────────────────────────────────────

const testeCatalog = `

    @Test
    @DisplayName("o 400 da forma é ProblemDetail: frase para gente no detail, e os campos à parte (ADR-089)")
    void o_400_da_forma_nomeia_os_campos_sem_o_valor() {
        Map<?, ?> resposta = criar(loja, token, "{\\"nome\\":\\"   \\",\\"ordem\\":0}")
                .expectStatus().isBadRequest()
                .expectHeader().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON)
                .expectBody(Map.class).returnResult().getResponseBody();

        assertThat(resposta.get("detail")).isEqualTo("${FRASE_FORMA}");
        assertThat(resposta.get("campos")).isEqualTo(List.of("nome"));
    }

    @Test
    @DisplayName("JSON quebrado: 400 com a frase fixa, e nada do que veio (ADR-089)")
    void json_quebrado_e_400_com_frase_fixa() {
        String resposta = criar(loja, token, "{\\"nome\\":\\"Pizzas do Zé")
                .expectStatus().isBadRequest()
                .expectHeader().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON)
                .expectBody(String.class).returnResult().getResponseBody();

        assertThat(resposta).contains("${FRASE_ILEGIVEL}");
        assertThat(resposta).doesNotContain("Pizzas do Zé");
    }

    @Test
    @DisplayName("loja que não é UUID: 400 com a frase fixa (ADR-089)")
    void loja_que_nao_e_uuid_e_400_com_frase_fixa() {
        String resposta = cliente().get()
                .uri("/api/v1/merchants/loja-do-ze/catalog/categorias")
                .header("Authorization", "Bearer " + token)
                .exchange()
                .expectStatus().isBadRequest()
                .expectHeader().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON)
                .expectBody(String.class).returnResult().getResponseBody();

        assertThat(resposta).contains("${FRASE_ID}");
    }`;

const testeMerchant = `    @Test
    void o_400_da_forma_nomeia_os_campos_sem_o_valor() {
        Map<?, ?> resposta = criar(IDENTITY.tokenDe(UUID.randomUUID()), CORPO.formatted("   ", "123.456.789-09"))
                .expectStatus().isBadRequest()
                .expectHeader().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON)
                .expectBody(Map.class).returnResult().getResponseBody();

        assertThat(resposta.get("detail")).isEqualTo("${FRASE_FORMA}");
        assertThat(resposta.get("campos")).isEqualTo(List.of("identificacao.nome"));
        // Nem o documento nem o telefone voltam no corpo (ADR-089).
        assertThat(resposta.toString()).doesNotContain("123.456.789-09").doesNotContain("98765-4321");
    }

    @Test
    void json_quebrado_e_400_com_frase_fixa() {
        String resposta = criar(IDENTITY.tokenDe(UUID.randomUUID()),
                "{ \\"identificacao\\": { \\"documento\\": \\"123.456.789-09\\"")
                .expectStatus().isBadRequest()
                .expectHeader().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON)
                .expectBody(String.class).returnResult().getResponseBody();

        assertThat(resposta).contains("${FRASE_ILEGIVEL}");
        assertThat(resposta).doesNotContain("123.456.789-09");
    }

    @Test
    void loja_que_nao_e_uuid_e_400_com_frase_fixa() {
        String resposta = cliente().get().uri("/api/v1/merchants/loja-do-ze/settings/horario")
                .header("Authorization", "Bearer " + IDENTITY.tokenDe(UUID.randomUUID()))
                .exchange()
                .expectStatus().isBadRequest()
                .expectHeader().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON)
                .expectBody(String.class).returnResult().getResponseBody();

        assertThat(resposta).contains("${FRASE_ID}");
    }

`;

const testeIdentity = `

    @Test
    void o_400_da_forma_nomeia_os_campos_sem_o_valor() {
        String corpo = postarLogin("{\\"telefone\\":\\"" + TELEFONE + "\\"}", HttpStatus.BAD_REQUEST);

        assertThat(corpo).contains("\\"detail\\":\\"${FRASE_FORMA}\\"");
        assertThat(corpo).contains("\\"campos\\":[\\"senha\\"]");
        // O telefone recebido não volta no corpo (ADR-089).
        assertThat(corpo).doesNotContain(TELEFONE);
    }

    @Test
    void json_quebrado_e_400_com_frase_fixa() {
        String corpo = postarLogin("{\\"telefone\\":\\"" + TELEFONE, HttpStatus.BAD_REQUEST);

        assertThat(corpo).contains("${FRASE_ILEGIVEL}");
        assertThat(corpo).doesNotContain(TELEFONE);
    }`;

// ── os tratadores ─────────────────────────────────────────────────────────────

const tratadorForma = `

    /**
     * 400: o corpo veio fora da forma do DTO — campo ausente, em branco, nulo (ADR-089).
     *
     * <p>O {@code detail} é para gente, porque a tela o mostra como veio (ADR-055). Os nomes dos
     * campos recusados vão na propriedade {@code campos}, para quem chama a API sem tela. O valor
     * recebido não volta nunca: pode ser telefone, documento ou senha.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail corpoForaDaForma(MethodArgumentNotValidException excecao) {
        List<String> campos = excecao.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getField)
                .distinct()
                .sorted()
                .toList();
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, "${FRASE_FORMA}");
        problema.setProperty("campos", campos);
        return problema;
    }

    /**
     * 400: o corpo não se lê como o JSON desta rota — quebrado, ausente, ou com um valor que não
     * converte (ADR-089). A mensagem do conversor não sai: ela cita o trecho recebido.
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ProblemDetail corpoIlegivel(HttpMessageNotReadableException excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                "${FRASE_ILEGIVEL}");
    }`;

const tratadorId = `

    /**
     * 400: um identificador do endereço não converte — a loja ou o produto que não é UUID
     * (ADR-089). A frase é fixa e não repete o que veio.
     */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ProblemDetail identificadorInvalido(MethodArgumentTypeMismatchException excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                "${FRASE_ID}");
    }`;

const IMPORTS_FORMA =
  'import org.springframework.http.ProblemDetail;\n' +
  'import org.springframework.http.converter.HttpMessageNotReadableException;\n' +
  'import org.springframework.validation.FieldError;\n' +
  'import org.springframework.web.bind.MethodArgumentNotValidException;\n';
const IMPORT_ID =
  'import org.springframework.web.bind.annotation.RestControllerAdvice;\n' +
  'import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;\n';

const noFim = (bloco) => (s, f) => {
  if (!/\n}\n$/.test(s)) throw new Error(f + ': não termina em "}" e quebra de linha');
  return s.replace(/\n}\n$/, bloco + '\n}\n');
};

const trocas = passo === 'testes' ? {
  [CAT + '/test/java/com/deliveryplatform/catalog/integration/CategoriaControllerIT.java']: [
    ['        criar(loja, token, "{\\"ordem\\":0}").expectStatus().isBadRequest();\n\n' +
     '        assertThat(categorias.daLoja(loja)).isEmpty();\n    }',
     '        criar(loja, token, "{\\"ordem\\":0}").expectStatus().isBadRequest();\n\n' +
     '        assertThat(categorias.daLoja(loja)).isEmpty();\n    }' + testeCatalog],
  ],
  [MER + '/test/java/com/deliveryplatform/merchant/integration/CriarEstabelecimentoIT.java']: [
    ['import java.util.List;\n', 'import java.util.List;\nimport java.util.Map;\n'],
    ['    @Test\n    void sem_token_e_401() {', testeMerchant + '    @Test\n    void sem_token_e_401() {'],
  ],
  [IDE + '/test/java/com/deliveryplatform/identity/integration/AutenticacaoIT.java']: [
    ['        postarLogin("{\\"telefone\\":\\"" + TELEFONE + "\\"}", HttpStatus.BAD_REQUEST);\n    }',
     '        postarLogin("{\\"telefone\\":\\"" + TELEFONE + "\\"}", HttpStatus.BAD_REQUEST);\n    }' + testeIdentity],
  ],
} : {
  [CAT + '/main/java/com/deliveryplatform/catalog/api/error/TratadorDeErros.java']: [
    ['import org.springframework.http.ProblemDetail;\n', IMPORTS_FORMA],
    ['import org.springframework.web.bind.annotation.RestControllerAdvice;\n', IMPORT_ID],
    [noFim(tratadorForma + tratadorId)],
  ],
  [MER + '/main/java/com/deliveryplatform/merchant/api/error/TratadorDeErros.java']: [
    ['import java.net.URI;\n', 'import java.net.URI;\nimport java.util.List;\n'],
    ['import org.springframework.http.ProblemDetail;\n', IMPORTS_FORMA],
    ['import org.springframework.web.bind.annotation.RestControllerAdvice;\n', IMPORT_ID],
    [noFim(tratadorForma + tratadorId)],
  ],
  [IDE + '/main/java/com/deliveryplatform/identity/api/error/TratadorDeErros.java']: [
    ['import org.springframework.http.ProblemDetail;\n', IMPORTS_FORMA],
    ['import com.deliveryplatform.identity.domain.exception.TelefoneInvalido;\n',
     'import com.deliveryplatform.identity.domain.exception.TelefoneInvalido;\n\nimport java.util.List;\n'],
    [' * formato do corpo (JSON quebrado, campo ausente) continua sendo 400 pelo\n' +
     ' * tratamento padrão do Spring MVC: requisição malformada não é tentativa de\n',
     ' * formato do corpo (JSON quebrado, campo ausente) continua sendo 400, pelos dois\n' +
     ' * tratadores do fim (ADR-089): requisição malformada não é tentativa de\n'],
    [noFim(tratadorForma)],
  ],
  'frontend/src/api/cliente.ts': [
    [' * | corpo malformado | 400 padrão do Spring |\n',
     ' * | corpo fora da forma, ou que não se lê | `ProblemDetail` com `detail` para gente; na forma, os nomes em `campos` (ADR-089) |\n'],
  ],
};

const saida = {};
let n = 0;
for (const [f, lista] of Object.entries(trocas)) {
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('\r\n')) throw new Error(f + ': CRLF');
  for (const item of lista) {
    if (typeof item[0] === 'function') { s = item[0](s, f); n++; continue; }
    const [a, b] = item;
    const k = s.split(a).length - 1;
    if (k !== 1) throw new Error(`${f}: "${a.slice(0, 60)}" ocorre ${k} vez(es)`);
    s = s.replace(a, () => b);
    n++;
  }
  saida[f] = s;
}
for (const [f, s] of Object.entries(saida)) fs.writeFileSync(f, s);
console.log(`ok (${passo}): ${Object.keys(saida).length} arquivos, ${n} trocas`);
