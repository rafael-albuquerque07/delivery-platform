// E-11 — as trocas no pacote, antes do aplica-e11.mjs. Roda da raiz: node e11/maos-e11.js
// Cada trecho casa uma vez só, e nada é escrito antes de todos casarem.
// As de código (1 a 3) e as da ADR-092 (4 e 5) são as respostas do Rafael, de 27/12/2026; as outras são de texto.
const fs = require('node:fs');
const B = 'backend/services/merchant-service/src/';
const N = 'e11/novos/' + B;
const J = 'java/com/deliveryplatform/merchant/';
const saida = {};
let n = 0;
const ler = (p) => (saida[p] ??= fs.readFileSync(p, 'utf8'));
const troca = (p, a, b) => {
  const c = ler(p).split(a).length - 1;
  if (c !== 1) throw new Error(`${p}: casou ${c} — ${a.slice(0, 70)}`);
  saida[p] = saida[p].replace(a, () => b);
  n += 1;
};
const V10 = N + 'main/resources/db/migration/V10__cria_troca_de_documento.sql';
const ADR = 'e11/textos/ADR-092-a-loja-corrige-o-que-o-cadastro-gravou.md';
const APL = 'e11/aplica-e11.mjs';
const TETO = '@DecimalMax("99999999999999999.99")';

// ── 1 · o índice
troca(V10, '    on troca_de_documento (estabelecimento_id, trocado_em desc);',
  '    on troca_de_documento (estabelecimento_id, trocado_em desc);\n\ncreate index idx_troca_de_documento_trocado_por\n    on troca_de_documento (trocado_por);');

// ── 2 e 3 · a rota nova
const TROCO = N + 'main/' + J + 'api/dto/PoliticaDeTrocoDaLojaRequest.java';
troca(TROCO, 'import jakarta.validation.constraints.NotNull;', 'import jakarta.validation.constraints.DecimalMax;\nimport jakarta.validation.constraints.NotNull;');
troca(TROCO, ' * ter pedido.\n *\n', ' * ter pedido.\n *\n * <p>O teto do fundo é o tamanho da coluna, {@code NUMERIC(19,2)}, e não um limite de negócio.\n *\n');
troca(TROCO, '@NotNull BigDecimal fundoMaximoDeTroco', `@NotNull ${TETO} BigDecimal fundoMaximoDeTroco`);
const DADOS = N + 'main/' + J + 'api/dto/DadosDaLojaRequest.java';
for (const m of [120, 240, 80]) troca(DADOS, `@Size(max = ${m})`, `@Size(min = 1, max = ${m})`);
const IT = N + 'test/' + J + 'integration/CadastroDaLojaIT.java';
troca(IT, '    // ── a autorização, nas dez operações', `    @Test
    @DisplayName("13 · fundo de troco maior que a coluna é 400, e não 500; nada muda")
    void fundo_maior_que_a_coluna() {
        put(TROCO, loja, marli,
                "{\\"fundoMaximoDeTroco\\":100000000000000000,\\"aceitaPedidoSemTrocoDisponivel\\":true}")
                .expectStatus().isBadRequest();
        assertThat(gravada(loja).getPoliticaDeTroco()).isEqualTo(LojaDeTeste.troco());
    }

    // ── a autorização, nas dez operações`);

// ── 2 e 3 · o cadastro, e as trocas de texto do codigo.json
const cod = JSON.parse(fs.readFileSync('e11/codigo.json', 'utf8'));
const noPara = (lista, fim, a, b) => {
  const t = cod.trocas[lista].filter((x) => x.arquivo.endsWith(fim) && x.para.includes(a));
  if (t.length !== 1 || t[0].para.split(a).length !== 2) throw new Error(`codigo.json, ${fim}: ${t.length} — ${a.slice(0, 60)}`);
  t[0].para = t[0].para.replace(a, () => b);
  n += 1;
};
const REQ = B + 'main/' + J + 'api/dto/CriarEstabelecimentoRequest.java';
for (const m of [120, 240, 80]) noPara('codigo', '/CriarEstabelecimentoRequest.java', `@Size(max = ${m})`, `@Size(min = 1, max = ${m})`);
noPara('codigo', '/CriarEstabelecimentoRequest.java', 'o texto maior que a\n * coluna (E-11: até ela, caía no banco como 500)', 'o texto e o fundo de troco\n * maiores que a coluna (E-11: até ela, caíam no banco como 500)');
noPara('codigo', '/Papel.java', 'quem o troca, troca a prova com que se recupera a\n * loja (ADR-092)', 'quem o troca muda o cadastro contra o qual a\n * titularidade se confere (ADR-029 §3, ADR-092)');
const nova = (lista, arquivo, de, para) => {
  if (fs.readFileSync(arquivo, 'utf8').split(de).length !== 2) throw new Error('troca nova não casa: ' + de.slice(0, 60));
  cod.trocas[lista].push({ arquivo, de, para });
  n += 1;
};
nova('codigo', REQ, 'import jakarta.validation.Valid;\n', 'import jakarta.validation.Valid;\nimport jakarta.validation.constraints.DecimalMax;\n');
nova('codigo', REQ, '            @NotNull BigDecimal fundoMaximoDeTroco,', `            @NotNull ${TETO} BigDecimal fundoMaximoDeTroco,`);
nova('codigo', B + 'main/' + J + 'application/usecase/CriarEstabelecimentoService.java',
  'a loja é construída — e é <b>só aqui</b> que a recusa do agregado vira',
  'a loja é construída — e, <b>nesta criação, só aqui</b> a recusa do agregado vira');
noPara('testes', '/CriarEstabelecimentoIT.java', '    void texto_maior_que_a_coluna_e_400_e_nao_500() {', `    void fundo_de_troco_maior_que_a_coluna_e_400_e_nao_500() {
        Map<?, ?> resposta = criar(IDENTITY.tokenDe(UUID.randomUUID()),
                CORPO.formatted("Cantina", "123.456.789-09").replace("50.00", "100000000000000000"))
                .expectStatus().isBadRequest()
                .expectBody(Map.class).returnResult().getResponseBody();

        assertThat(resposta.get("campos")).isEqualTo(List.of("politicaDeTroco.fundoMaximoDeTroco"));
    }

    /** O mesmo defeito, no texto. */
    @Test
    void texto_maior_que_a_coluna_e_400_e_nao_500() {`);
noPara('testes', '/CriarEstabelecimentoIT.java', 'Até a E-11, o texto maior que a coluna passava do DTO', 'Até a E-11, o valor maior que a coluna passava do DTO');

// ── 4 e 5 · as decisões do Rafael, na ADR-092
troca(ADR, '**só muda com a loja fechada**.\n', `**só muda com a loja fechada**.

**E mais quatro, do mesmo dia, sobre o que esta ADR propunha:** só o administrador **vê** o documento, além de só ele
o trocar; loja pausada não conta como fechada; sem retirada, o desconto dela volta a zero; e o telefone muda sem
histórico até o primeiro gatilho abaixo.
`);
troca(ADR, '**O telefone da loja muda sem histórico.** O recuperador não vê que ele mudou, e o canal da loja é o segundo elemento\nda prova (ADR-029 §3). O primeiro é o documento, e esse tem histórico: o telefone sozinho não recupera nada. O\nprimeiro gatilho abaixo é este.',
  '**O telefone da loja muda sem histórico**, por decisão do Rafael, de 27/12/2026. O recuperador não vê que ele mudou, e\no canal da loja é um dos segundos elementos da prova (ADR-029 §3). O primeiro é o documento do titular batendo com o\ncadastro, e o do cadastro tem histórico: o telefone sozinho não recupera nada. O primeiro gatilho abaixo é este.');
troca(ADR, '**O primeiro pedido de recuperação de uma loja.** Aí o procedimento diz quanto tempo uma troca de documento ou de\ntelefone precisa ter para a prova valer, e se o telefone ganha histórico.',
  '**A primeira loja que aceitar usar o produto, ou o primeiro pedido de recuperação de uma loja, o que vier antes.** Aí se\ndecide se o telefone ganha histórico, e o procedimento diz quanto tempo uma troca de documento ou de telefone precisa\nter para a prova valer.');
troca(ADR, 'banco, como 500; agora é 400 nas duas rotas.', 'banco, como 500; agora é 400 nas duas rotas. O fundo de troco maior que a coluna, também: o teto é o tamanho dela, e não\num limite de negócio.');

// ── o texto: o documento sozinho não prova nada (ADR-029 §3)
troca(V10, `-- O documento é metade da prova de titularidade da loja (ADR-029 §3): quem o troca,
-- troca a prova. Por isso a troca deixa rastro — o que saiu, quem trocou e quando —,
-- e quem confere um pedido de recuperação lê esta tabela antes de decidir
`, `-- O documento faz parte do cadastro contra o qual a titularidade se confere (ADR-029
-- §3). Sozinho não prova nada, porque é público; mas quem o troca muda aquilo com que o
-- documento do titular tem de bater. Por isso a troca deixa rastro — o que saiu, quem
-- trocou e quando —, e quem confere um pedido de recuperação lê esta tabela antes de decidir
`);
troca(N + 'main/' + J + 'application/usecase/CorrigirDocumentoService.java', `O documento é metade da prova com que se recupera a loja, e a
 * recuperação promove a administrador (ADR-029 §3 e §4): um colaborador que o trocasse pelo próprio
 * estaria a meio caminho de virar administrador. Impedir escalada é a função do papel
`, `O documento faz parte do cadastro contra o qual a titularidade
 * se confere, e a recuperação promove a administrador (ADR-029 §3 e §4). Sozinho ele não prova nada,
 * porque é público; mas um colaborador que o trocasse pelo próprio faria o cadastro bater com ele.
 * Impedir escalada é a função do papel
`);
troca(N + 'main/' + J + 'domain/model/TrocaDeDocumento.java', `porque o documento é metade da prova de titularidade (ADR-029 §3): quem confere um pedido de
 * recuperação precisa ver que ele mudou.`, `porque a titularidade se confere contra o cadastro, e o documento está nele (ADR-029 §3): quem
 * confere um pedido de recuperação precisa ver que ele mudou.`);
troca(ADR, `O documento é parte da prova com que se
recupera a loja, e a recuperação promove a administrador (ADR-029 §3 e §4): um colaborador que o trocasse pelo
próprio estaria a meio caminho disso.`, `O documento faz parte do cadastro contra o
qual a titularidade se confere, e a recuperação promove a administrador (ADR-029 §3 e §4). Sozinho ele não prova nada,
porque é público; mas um colaborador que o trocasse pelo próprio faria o cadastro bater com ele.`);
troca(APL, `o documento é parte da prova com que se
recupera a loja, e a recuperação promove a administrador. **Nenhuma outra rota pergunta pelo papel para
autorizar**, e uma nova só pergunta se a razão for esta.`, `o documento faz parte do cadastro contra o qual a
titularidade se confere, e a recuperação promove a administrador. **É a única rota que pergunta pelo papel para
autorizar.** As operações de equipe já o consultam, no domínio, pela A1, e isso não muda.`);
troca(APL, `o documento é parte da prova com que se recupera a loja (ADR-029 §3), e
> quem recupera vira administrador.`, `o documento faz parte do cadastro contra o qual a titularidade se confere (ADR-029
> §3), e quem recupera a loja vira administrador.`);

// ── o texto: a faixa mais curta que o salto do relógio
troca(ADR, `**O expediente não duplica nem se perde:** a faixa começa numa hora civil, e o dia operacional dela é o mesmo em
qualquer fuso.`, `**O expediente não duplica:** a faixa começa numa hora civil, e o dia operacional dela é o mesmo em qualquer fuso. Só se
perde a abertura de uma faixa mais curta que o salto do relógio, e quem reativa o que acabou é a abertura seguinte.`);

// ── a frase do estabelecimento.md que a rodada torna falsa
const velha = '> Governa a configuração da loja inteira — o horário desde a E-4, e o resto da H1.2 quando\n> ganhar rota. ';
if (fs.readFileSync('docs/dominio/estabelecimento.md', 'utf8').split(velha).length !== 2) throw new Error('estabelecimento.md');
troca(APL, "const REC = 'docs/operacao/recuperacao-de-acesso.md';", 'troca(DOM, ' + JSON.stringify(velha) + ', '
  + JSON.stringify('> Governa a configuração da loja inteira — o horário desde a E-4, o resto da H1.2 desde a E-9 e a\n> E-11 (ADR-092), e as áreas desde a E-10; a pausa não tem rota. ')
  + ");\nconst REC = 'docs/operacao/recuperacao-de-acesso.md';");

for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
fs.writeFileSync('e11/codigo.json', JSON.stringify(cod, null, 1) + '\n');
console.log(`ok, maos: ${n} trocas em ${Object.keys(saida).length + 1} arquivos do pacote`);
