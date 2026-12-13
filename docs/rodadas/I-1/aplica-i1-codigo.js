// I-1 v3 — roda da raiz do repositório, em quatro passos, nesta ordem:
//   node i1/aplica-i1-codigo.js testes     → os testes: o ContratoDeErrosIT do identity, o 415 da cadeia,
//                                            o valor recusado que não volta, os doesNotContain que nada provavam,
//                                            e o par da documentação do identity (aberta e fechada)
//   node i1/aplica-i1-codigo.js contrato   → as recusas declaradas nas três rotas do identity (@ApiResponses),
//                                            e a resposta genérica do springdoc desligada no identity (ADR-053 §1)
//   node i1/aplica-i1-codigo.js seguranca  → o SecurityConfig do identity: o comentário do dispatch de erro,
//                                            e a documentação aberta por propriedade (ADR-050, linha 24 do razão)
//   node i1/aplica-i1-codigo.js javadocs   → os javadocs dos três TratadorDeErros e o comentário do caso A6
// Cada troca casa uma vez só, ou nada é escrito. Nenhum arquivo com CRLF.
const fs = require('fs');
const passo = process.argv[2];
if (!['testes', 'contrato', 'seguranca', 'javadocs'].includes(passo)) throw new Error('passo: testes, contrato, seguranca ou javadocs');

const B = 'backend/services/';
const IDE = B + 'identity-service/src/';
const MER = B + 'merchant-service/src/';
const CAT = B + 'catalog-service/src/';
const IT_IDE = IDE + 'test/java/com/deliveryplatform/identity/integration/';

const noFim = (bloco) => (s, f) => {
  if (!/\n}\n$/.test(s)) throw new Error(f + ': não termina em "}" e quebra de linha');
  return s.replace(/\n}\n$/, bloco + '\n}\n');
};

// ── os testes ──────────────────────────────────────────────────────────────

const autenticacaoAntes =
  '    @Test\n' +
  '    void o_400_da_forma_nomeia_os_campos_sem_o_valor() {\n' +
  '        String corpo = postarLogin("{\\"telefone\\":\\"" + TELEFONE + "\\"}", HttpStatus.BAD_REQUEST);\n' +
  '\n' +
  '        assertThat(corpo).contains("\\"detail\\":\\"confira os campos e tente de novo\\"");\n' +
  '        assertThat(corpo).contains("\\"campos\\":[\\"senha\\"]");\n' +
  '        // O telefone recebido não volta no corpo (ADR-089).\n' +
  '        assertThat(corpo).doesNotContain(TELEFONE);\n' +
  '    }\n' +
  '\n' +
  '    @Test\n' +
  '    void json_quebrado_e_400_com_frase_fixa() {\n' +
  '        String corpo = postarLogin("{\\"telefone\\":\\"" + TELEFONE, HttpStatus.BAD_REQUEST);\n' +
  '\n' +
  '        assertThat(corpo).contains("não foi possível ler a requisição; recarregue a página e tente de novo");\n' +
  '        assertThat(corpo).doesNotContain(TELEFONE);\n' +
  '    }\n';

const autenticacaoDepois =
  '    /**\n' +
  '     * A senha que falta é o campo recusado, e a lista é comparada inteira: o valor recebido não\n' +
  '     * entra nela. O valor <b>recusado</b> que não volta está no {@code CadastroIT}, onde há um.\n' +
  '     */\n' +
  '    @Test\n' +
  '    void o_400_da_forma_nomeia_os_campos_sem_o_valor() {\n' +
  '        Map<?, ?> resposta = postarLoginComProblema("{\\"telefone\\":\\"" + TELEFONE + "\\"}");\n' +
  '\n' +
  '        assertThat(resposta.get("detail")).isEqualTo("confira os campos e tente de novo");\n' +
  '        assertThat(resposta.get("campos")).isEqualTo(List.of("senha"));\n' +
  '    }\n' +
  '\n' +
  '    @Test\n' +
  '    void json_quebrado_e_400_com_frase_fixa() {\n' +
  '        Map<?, ?> resposta = postarLoginComProblema("{\\"telefone\\":\\"" + TELEFONE);\n' +
  '\n' +
  '        assertThat(resposta.get("detail"))\n' +
  '                .isEqualTo("não foi possível ler a requisição; recarregue a página e tente de novo");\n' +
  '    }\n' +
  '\n' +
  '    /** O 400 que sai do {@code TratadorDeErros}: {@code application/problem+json}, como nos outros dois serviços. */\n' +
  '    private Map<?, ?> postarLoginComProblema(String corpo) {\n' +
  '        return http.post().uri("/api/v1/auth/login")\n' +
  '                .contentType(MediaType.APPLICATION_JSON)\n' +
  '                .body(corpo)\n' +
  '                .exchange()\n' +
  '                .expectStatus().isBadRequest()\n' +
  '                .expectHeader().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON)\n' +
  '                .expectBody(Map.class).returnResult().getResponseBody();\n' +
  '    }\n';

const testeCadastro =
  '    /**\n' +
  '     * O valor recusado não volta no corpo (ADR-089). O nome passa dos 120 caracteres que o\n' +
  '     * {@code SignupRequest} aceita: é um limite, e não um campo ausente — e a frase é a mesma.\n' +
  '     */\n' +
  '    @Test\n' +
  '    void o_valor_recusado_nao_volta_no_corpo() {\n' +
  '        String nome = "Marli da Silva ".repeat(9);\n' +
  '\n' +
  '        Map<?, ?> resposta = cliente().post().uri("/api/v1/auth/signup")\n' +
  '                .contentType(MediaType.APPLICATION_JSON)\n' +
  '                .body(new SignupRequest("11911110008", "123456", nome, "senha-da-marli"))\n' +
  '                .exchange()\n' +
  '                .expectStatus().isBadRequest()\n' +
  '                .expectHeader().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON)\n' +
  '                .expectBody(Map.class).returnResult().getResponseBody();\n' +
  '\n' +
  '        assertThat(resposta.get("detail")).isEqualTo("confira os campos e tente de novo");\n' +
  '        assertThat(resposta.get("campos")).isEqualTo(List.of("nome"));\n' +
  '        assertThat(resposta.toString()).doesNotContain("Marli da Silva");\n' +
  '    }\n' +
  '\n';

const rotasJavadocAntes =
  '     * mesma requisição chega à validação de verdade e falha nela — o 400 é\n' +
  '     * quem prova agora que o permitAll casou (401 fecharia a rota) e que o\n' +
  '     * dispatch de erro não é refiltrado (senão viraria 401 de novo).\n';
const rotasJavadocDepois =
  '     * mesma requisição chega à validação de verdade e falha nela — o 400 é\n' +
  '     * quem prova agora que o permitAll casou (401 fecharia a rota).\n' +
  '     *\n' +
  '     * <p><b>Desde a ADR-089 ele não prova mais o dispatch de erro.</b> O 400 sai do\n' +
  '     * {@code TratadorDeErros}, dentro da requisição, e não passa pelo {@code /error}.\n' +
  '     * Quem prova o dispatch é o caso do 415, abaixo.\n';

const teste415 = `

    /**
     * O 415 é o Spring recusando o tipo do corpo, fora do {@code TratadorDeErros}: a resposta
     * passa pelo {@code /error}, e só chega como 415 porque a cadeia libera o dispatch de erro
     * ({@code SecurityConfig}). Sem a liberação, o {@code /error} seria refiltrado e a resposta
     * viraria 401 — no login, uma credencial inválida que ninguém digitou.
     */
    @Test
    void corpo_que_nao_e_json_e_415_e_nao_401() {
        var resultado = http.post().uri("/api/v1/auth/login")
                .contentType(MediaType.TEXT_PLAIN)
                .body("telefone e senha")
                .exchange()
                .expectBody(String.class)
                .returnResult();

        assertThat(resultado.getStatus())
                .as("415 prova que o dispatch de erro passou pela cadeia sem token; 401 seria o /error refiltrado")
                .isEqualTo(HttpStatus.UNSUPPORTED_MEDIA_TYPE);
    }`;

// ── o contrato ─────────────────────────────────────────────────────────────

const IMPORTS_DOC =
  'import io.swagger.v3.oas.annotations.Operation;\n' +
  'import io.swagger.v3.oas.annotations.media.Content;\n' +
  'import io.swagger.v3.oas.annotations.responses.ApiResponse;\n' +
  'import io.swagger.v3.oas.annotations.responses.ApiResponses;\n';

const recusasDoLogin =
  '    @ApiResponses({\n' +
  '            @ApiResponse(responseCode = "200", description = "O token de acesso, do tipo Bearer"),\n' +
  '            @ApiResponse(responseCode = "400", description = "Corpo fora da forma: campo ausente, em branco, ou JSON que não se lê (ADR-089)", content = @Content),\n' +
  '            @ApiResponse(responseCode = "401", description = "A mesma recusa para telefone sem conta, telefone que não normaliza e senha errada (ADR-037 §7)", content = @Content)\n' +
  '    })\n';

const recusasDoCodigo =
  '    @ApiResponses({\n' +
  '            @ApiResponse(responseCode = "202", description = "Aceito, para todo telefone que normaliza: a resposta não diz quem já tem conta (ADR-042 §5)"),\n' +
  '            @ApiResponse(responseCode = "400", description = "Corpo fora da forma ou que não se lê, ou telefone que não normaliza (ADR-042 §5)", content = @Content)\n' +
  '    })\n';

const recusasDoCadastro =
  '    @ApiResponses({\n' +
  '            @ApiResponse(responseCode = "201", description = "A conta criada, com o id do usuário"),\n' +
  '            @ApiResponse(responseCode = "400", description = "Corpo fora da forma ou que não se lê, telefone que não normaliza, ou código que não vale — a mesma recusa para código nunca pedido, errado, expirado, estourado de tentativas, e telefone que passou a ter conta no meio do caminho (ADR-042 §5)", content = @Content)\n' +
  '    })\n';

// ── a segurança ────────────────────────────────────────────────────────────

const cadeiaAntes =
  '    public SecurityFilterChain filtros(HttpSecurity http) throws Exception {\n' +
  '        return http\n' +
  '                .csrf(AbstractHttpConfigurer::disable)\n' +
  '                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n' +
  '                .authorizeHttpRequests(rotas -> rotas\n' +
  '                        // A cadeia cobre os dispatches request, async e error. Sem esta\n' +
  '                        // linha, todo erro em rota pública é reencaminhado para /error,\n' +
  '                        // refiltrado, e vira 401: um 400 por JSON malformado no login\n' +
  '                        // chegaria ao cliente como credencial inválida -- e a ADR-037 §7,\n' +
  '                        // que manda o login responder 401 para tudo, esconderia o disfarce.\n' +
  '                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()\n' +
  '                        // exigir token para emitir token não fecha\n' +
  '                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/login").permitAll()\n' +
  '                        // exigir token para criar a conta que emite o primeiro token não\n' +
  '                        // fecha, pelo mesmo motivo do login (ADR-042 §1, §5)\n' +
  '                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/verification-code").permitAll()\n' +
  '                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/signup").permitAll()\n' +
  '                        // é a chave pública; protegê-la trava a partida do sistema inteiro\n' +
  '                        .requestMatchers(HttpMethod.GET, "/.well-known/jwks.json").permitAll()\n' +
  '                        // probe de contêiner não carrega credencial\n' +
  '                        .requestMatchers("/actuator/health/**").permitAll()\n' +
  '                        .anyRequest().authenticated())\n';
const cadeiaDepois =
  '    public SecurityFilterChain filtros(HttpSecurity http, DocsProperties docs) throws Exception {\n' +
  '        return http\n' +
  '                .csrf(AbstractHttpConfigurer::disable)\n' +
  '                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n' +
  '                .authorizeHttpRequests(rotas -> {\n' +
  '                    // A cadeia cobre os dispatches request, async e error. Sem esta\n' +
  '                    // linha, todo erro que o Spring manda ao /error é refiltrado e vira\n' +
  '                    // 401: o 415 de um corpo que não é JSON, no login, chegaria ao cliente\n' +
  '                    // como credencial inválida -- e a ADR-037 §7, que manda o login\n' +
  '                    // responder 401 a toda credencial recusada, esconderia o disfarce. O\n' +
  '                    // 400 da forma não passa mais por aqui: sai do TratadorDeErros, dentro\n' +
  '                    // da requisição (ADR-089). Quem prova é o RotasPublicasIT, no 415.\n' +
  '                    rotas.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll();\n' +
  '                    // exigir token para emitir token não fecha\n' +
  '                    rotas.requestMatchers(HttpMethod.POST, "/api/v1/auth/login").permitAll();\n' +
  '                    // exigir token para criar a conta que emite o primeiro token não\n' +
  '                    // fecha, pelo mesmo motivo do login (ADR-042 §1, §5)\n' +
  '                    rotas.requestMatchers(HttpMethod.POST, "/api/v1/auth/verification-code").permitAll();\n' +
  '                    rotas.requestMatchers(HttpMethod.POST, "/api/v1/auth/signup").permitAll();\n' +
  '                    // é a chave pública; protegê-la trava a partida do sistema inteiro\n' +
  '                    rotas.requestMatchers(HttpMethod.GET, "/.well-known/jwks.json").permitAll();\n' +
  '                    // probe de contêiner não carrega credencial\n' +
  '                    rotas.requestMatchers("/actuator/health/**").permitAll();\n' +
  '                    if (docs.abertas()) {\n' +
  '                        // ADR-050: só no computador de quem desenvolve, e o\n' +
  '                        // padrão da propriedade é false — esquecer fecha.\n' +
  '                        rotas.requestMatchers(\n' +
  '                                        "/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**")\n' +
  '                                .permitAll();\n' +
  '                    }\n' +
  '                    rotas.anyRequest().authenticated();\n' +
  '                })\n';

// ── os javadocs ────────────────────────────────────────────────────────────

const FORMA = '     * 400: o corpo veio fora da forma do DTO — campo ausente, em branco, nulo (ADR-089).\n';
const VALOR = '     * recebido não volta nunca: pode ser telefone, documento ou senha.\n';

const merchantClasseAntes =
  ' * Dois tratadores: {@code AcessoNegado} → 403 e {@code SemExpedientePorHorario}\n' +
  ' * → 409 (G-C1). Esta frase dizia "um tratador só" desde a C-B, e a G-C1 pôs o\n' +
  ' * segundo sem emendá-la.\n';
const merchantClasseDepois =
  ' * Catorze tratadores, e cada um devolve o código que monta no {@code ProblemDetail}:\n' +
  ' *\n' +
  ' * <ul>\n' +
  ' *   <li>{@code AcessoNegado} → 403, o mesmo corpo para os três casos de M7;</li>\n' +
  ' *   <li>{@code SemExpedientePorHorario} → 409 (G-C1, ADR-049 §5);</li>\n' +
  ' *   <li>{@code CadastroDeLojaRecusado} → 400 (ADR-060);</li>\n' +
  ' *   <li>{@code ConviteRecusado} → 400 (ADR-069);</li>\n' +
  ' *   <li>{@code HorarioRecusado} → 400 (ADR-073 §4);</li>\n' +
  ' *   <li>{@code AreasRecusadas} → 400 (ADR-081);</li>\n' +
  ' *   <li>{@code CondicoesRecusadas} → 400 (ADR-087);</li>\n' +
  ' *   <li>{@code OperacaoRecusada} → 400 (ADR-080);</li>\n' +
  ' *   <li>{@code ConviteInvalido} → 404, a mesma frase para os quatro casos (ADR-069 §3);</li>\n' +
  ' *   <li>{@code ConviteSemAutoridade} → 409 (ADR-069 §5);</li>\n' +
  ' *   <li>{@code JaPertenceAEquipe} → 409;</li>\n' +
  ' *   <li>{@code MethodArgumentNotValidException} → 400, com a lista dos {@code campos} (T-1, ADR-089);</li>\n' +
  ' *   <li>{@code HttpMessageNotReadableException} → 400 (T-1, ADR-089);</li>\n' +
  ' *   <li>{@code MethodArgumentTypeMismatchException} → 400 (T-1, ADR-089).</li>\n' +
  ' * </ul>\n' +
  ' *\n' +
  ' * <p>Até a I-1 esta frase dizia "Dois tratadores": o arquivo tinha onze antes da T-1, e catorze\n' +
  ' * depois.\n';

const merchantRotasAntes =
  ' * <p>Este serviço tem sete exceções de domínio escritas — escalada, A2, A3,\n' +
  ' * convite inválido, já pertence à equipe. <b>Nenhuma delas é alcançável por\n' +
  ' * HTTP ainda</b>, porque as quatro rotas que existem são leituras. Escrever os\n' +
  ' * tratadores agora seria escrever sete blocos que nenhuma requisição executa —\n' +
  ' * a peça-que-nunca-rodou em forma de {@code @ExceptionHandler}, e ainda por\n' +
  ' * cima a mais perigosa: um tratador errado só aparece no dia em que a exceção\n' +
  ' * finalmente acontece, que é o pior dia para descobrir.\n' +
  ' *\n' +
  ' * <p>Cada um nasce com a rota que o alcança.\n';
const merchantRotasDepois =
  ' * <p><b>Cada tratador nasce com a rota que o alcança.</b> Quando este arquivo nasceu, o\n' +
  ' * serviço já tinha exceções de domínio escritas e nenhuma alcançável por HTTP. Escrever os\n' +
  ' * tratadores antes das rotas seria escrever blocos que nenhuma requisição executa — a\n' +
  ' * peça-que-nunca-rodou em forma de {@code @ExceptionHandler}, e ainda por cima a mais\n' +
  ' * perigosa: um tratador errado só aparece no dia em que a exceção finalmente acontece, que é\n' +
  ' * o pior dia para descobrir.\n';

const orfao =
  '    /**\n' +
  '     * 400 para o pedido mínimo ou o desconto que o domínio recusa (ADR-080) — M17 e M15. A\n' +
  '     * frase é daqui, por motivo; a mensagem do domínio, com os valores como chegaram, fica na\n' +
  '     * causa.\n' +
  '     */\n';
const operacao = '    @ExceptionHandler(OperacaoRecusada.class)\n';

const trocas = passo === 'testes' ? {
  [IT_IDE + 'AutenticacaoIT.java']: [
    ['import java.time.Instant;\n', 'import java.time.Instant;\nimport java.util.List;\nimport java.util.Map;\n'],
    [autenticacaoAntes, autenticacaoDepois],
  ],
  [IT_IDE + 'CadastroIT.java']: [
    ['import org.testcontainers.postgresql.PostgreSQLContainer;\n',
     'import org.testcontainers.postgresql.PostgreSQLContainer;\n\nimport java.util.List;\nimport java.util.Map;\n'],
    ['    @Test\n    void as_duas_rotas_do_cadastro_sao_publicas() {',
     testeCadastro + '    @Test\n    void as_duas_rotas_do_cadastro_sao_publicas() {'],
  ],
  [IT_IDE + 'RotasPublicasIT.java']: [
    [rotasJavadocAntes, rotasJavadocDepois],
    [noFim(teste415)],
  ],
  [CAT + 'test/java/com/deliveryplatform/catalog/integration/CategoriaControllerIT.java']: [
    ['    @DisplayName("JSON quebrado: 400 com a frase fixa, e nada do que veio (ADR-089)")\n',
     '    @DisplayName("JSON quebrado: 400 com a frase fixa (ADR-089)")\n'],
    ['\n        assertThat(resposta).doesNotContain("Pizzas do Zé");\n', '\n'],
  ],
  [MER + 'test/java/com/deliveryplatform/merchant/integration/CriarEstabelecimentoIT.java']: [
    ['        // Nem o documento nem o telefone voltam no corpo (ADR-089).\n' +
     '        assertThat(resposta.toString()).doesNotContain("123.456.789-09").doesNotContain("98765-4321");\n', ''],
    ['\n        assertThat(resposta).doesNotContain("123.456.789-09");\n', '\n'],
  ],
} : passo === 'seguranca' ? {
  [IDE + 'main/java/com/deliveryplatform/identity/config/SecurityConfig.java']: [
    ['@EnableConfigurationProperties(JwtProperties.class)\n', '@EnableConfigurationProperties({JwtProperties.class, DocsProperties.class})\n'],
    [cadeiaAntes, cadeiaDepois],
  ],
  [IDE + 'main/resources/application.yml']: [
    ['delivery:\n  # A fixture de desenvolvimento (ADR-059)',
     'delivery:\n  # A documentação viva sem token, só no seu computador (ADR-050).\n  docs:\n    abertas: ${DELIVERY_DOCS_ABERTAS:false}\n  # A fixture de desenvolvimento (ADR-059)'],
  ],
  ['docker-compose.yml']: [
    ['      DELIVERY_SEMEADURA: ${DELIVERY_SEMEADURA:-false}\n      DELIVERY_SEMEADURA_SENHA: ${DELIVERY_SEMEADURA_SENHA:-}\n    volumes:\n      # O arquivo, e não a pasta, e somente leitura.',
     '      DELIVERY_SEMEADURA: ${DELIVERY_SEMEADURA:-false}\n      DELIVERY_SEMEADURA_SENHA: ${DELIVERY_SEMEADURA_SENHA:-}\n      DELIVERY_DOCS_ABERTAS: ${DELIVERY_DOCS_ABERTAS:-false}\n    volumes:\n      # O arquivo, e não a pasta, e somente leitura.'],
  ],
} : passo === 'contrato' ? {
  [IDE + 'main/resources/application.yml']: [
    ['springdoc:\n  swagger-ui:\n    path: /swagger-ui.html\n',
     'springdoc:\n  swagger-ui:\n    path: /swagger-ui.html\n' +
     '  # Desligado de propósito (ADR-053 §1): ligado, toda resposta que um\n' +
     '  # @RestControllerAdvice anuncia vira resposta de TODAS as operações — medido\n' +
     '  # na G-E, no catalog. Cada rota declara as próprias recusas em @ApiResponses,\n' +
     '  # e o ContratoDeErrosIT prova. No identity desde a I-1.\n' +
     '  override-with-generic-response: false\n'],
  ],
  [IDE + 'main/java/com/deliveryplatform/identity/api/controller/AutenticacaoController.java']: [
    ['import io.swagger.v3.oas.annotations.Operation;\n', IMPORTS_DOC],
    ['    @Operation(summary = "Entra no painel com telefone e senha, e recebe o token")\n',
     recusasDoLogin + '    @Operation(summary = "Entra no painel com telefone e senha, e recebe o token")\n'],
  ],
  [IDE + 'main/java/com/deliveryplatform/identity/api/controller/CadastroController.java']: [
    ['import io.swagger.v3.oas.annotations.Operation;\n', IMPORTS_DOC],
    ['    @Operation(summary = "Envia o código de verificação para o telefone do cadastro")\n',
     recusasDoCodigo + '    @Operation(summary = "Envia o código de verificação para o telefone do cadastro")\n'],
    ['    @Operation(summary = "Cria a conta, com o código de verificação")\n',
     recusasDoCadastro + '    @Operation(summary = "Cria a conta, com o código de verificação")\n'],
  ],
} : {
  [IDE + 'main/java/com/deliveryplatform/identity/api/error/TratadorDeErros.java']: [
    [FORMA, '     * 400: o corpo veio fora da forma do DTO — campo ausente, em branco, nulo, ou fora do\n' +
            '     * tamanho que o {@code SignupRequest} aceita no nome e na senha (ADR-089).\n'],
    [VALOR, '     * recebido não volta nunca: pode ser telefone ou senha.\n'],
  ],
  [CAT + 'main/java/com/deliveryplatform/catalog/api/error/TratadorDeErros.java']: [
    [FORMA, '     * 400: o corpo veio fora da forma do DTO — campo ausente, em branco, nulo, ou abaixo do\n' +
            '     * mínimo que o {@code CotacaoRequest} aceita na quantidade (ADR-089).\n'],
    [VALOR, '     * recebido não volta nunca.\n'],
  ],
  [MER + 'main/java/com/deliveryplatform/merchant/api/error/TratadorDeErros.java']: [
    [merchantClasseAntes, merchantClasseDepois],
    [merchantRotasAntes, merchantRotasDepois],
    [orfao, ''],
    [operacao, orfao + operacao],
    [FORMA, '     * 400: o corpo veio fora da forma do DTO — campo ausente, em branco, nulo, ou mais longo do\n' +
            '     * que o DTO aceita: o nome da área de entrega, o bairro e o CEP das condições (ADR-089).\n'],
    [VALOR, '     * recebido não volta nunca: pode ser telefone ou documento.\n'],
    ['     * 400: um identificador do endereço não converte — a loja ou o produto que não é UUID\n',
     '     * 400: um identificador do endereço não converte — a loja que não é UUID\n'],
  ],
  ['frontend/src/paginas/CadastroDeLojaPage.test.tsx']: [
    ["  it('A6 · o 400 sem detail mostra a mensagem do cliente', async () => {\n",
     "  it('A6 · o 400 sem detail mostra a mensagem do cliente', async () => {\n" +
     '    // Desde a ADR-089 o merchant manda `detail` em todo 400; a tela não depende disso.\n'],
  ],
};

const saida = {};
for (const [f, lista] of Object.entries(trocas)) {
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('\r\n')) throw new Error(f + ': CRLF');
  for (const item of lista) {
    if (typeof item[0] === 'function') { s = item[0](s, f); continue; }
    const [a, b] = item;
    const k = s.split(a).length - 1;
    if (k !== 1) throw new Error(`${f}: "${a.slice(0, 70)}" ocorre ${k} vez(es)`);
    s = s.replace(a, () => b);
  }
  saida[f] = s;
}

const NOVOS = passo === 'testes'
  ? ['ContratoDeErrosIT.java', 'DocumentacaoAbertaIT.java', 'DocumentacaoFechadaIT.java'].map((n) => [n, IT_IDE + n])
  : passo === 'seguranca'
    ? [['DocsProperties.java', IDE + 'main/java/com/deliveryplatform/identity/config/DocsProperties.java']]
    : [];
for (const [, destino] of NOVOS) if (fs.existsSync(destino)) throw new Error(destino + ' já existe');
if (passo === 'testes') {
  if (fs.readFileSync(IT_IDE + 'CadastroIT.java', 'utf8').includes('11911110008')) throw new Error('o telefone 11911110008 já está em uso no CadastroIT');
}

// A lista do javadoc de classe nomeia exatamente as exceções das anotações — no catalog e no merchant.
if (passo === 'javadocs') {
  for (const f of [CAT + 'main/java/com/deliveryplatform/catalog/api/error/TratadorDeErros.java',
                   MER + 'main/java/com/deliveryplatform/merchant/api/error/TratadorDeErros.java']) {
    const s = saida[f];
    const anotadas = [...s.matchAll(/^\s*@ExceptionHandler\((\w+)\.class\)/gm)].map((m) => m[1]).sort();
    const ul = s.slice(s.indexOf('<ul>'), s.indexOf('</ul>'));
    const listadas = [...ul.matchAll(/<li>\{@code (\w+)\}(?: e \{@code (\w+)\})?/g)].flatMap((m) => m.slice(1).filter(Boolean)).sort();
    if (JSON.stringify(anotadas) !== JSON.stringify(listadas)) {
      throw new Error(f + ': a lista do javadoc não bate com as anotações\n  anotadas: ' + anotadas + '\n  listadas: ' + listadas);
    }
    console.log(f.split('/')[2] + ': ' + anotadas.length + ' anotadas, ' + listadas.length + ' na lista');
  }
}

for (const [f, s] of Object.entries(saida)) fs.writeFileSync(f, s);
for (const [origem, destino] of NOVOS) fs.copyFileSync('i1/' + origem, destino);
console.log(`ok (${passo}): ${Object.keys(saida).length} trocados, ${NOVOS.length} novos`);
