// E-12, à mão — roda da raiz, UMA vez, depois das mutações: node e12/maos-e12-diff.js
// As correções de texto do revisor-de-diff (B1 a B4). Nenhuma muda comportamento.
const fs = require('fs');
const C = 'backend/services/catalog-service/src/';
const P = 'java/com/deliveryplatform/catalog/';
const L = 'backend/services/merchant-service/src/test/java/com/deliveryplatform/merchant/integration/PermissaoDeMarcarIT.java';
const T = [
  [L, 'grava os membros como estavam, e\n * migra o resto. É a forma do', 'grava os membros como estavam, e\n * migra até a {@code V11}. É a forma do'],
  [L, 'migraAteAV10GravaOsMembrosEMigraOResto', 'migraAteAV10GravaOsMembrosEMigraAteAV11'],
  [C + 'main/' + P + 'api/error/TratadorDeErros.java',
    '     * 404: o grupo onde a opção nova entraria não é deste produto (ADR-077). A frase é\n     * escrita aqui, e é fixa.\n',
    '     * 404: o grupo que a URL nomeia não é deste produto — ao acrescentar uma opção (ADR-077) ou ao\n     * corrigir o grupo (ADR-093). A frase é escrita aqui, e é fixa.\n'],
  [C + 'main/' + P + 'domain/exception/GrupoNaoEncontrado.java',
    'e o que falta é o grupo onde a opção nova entraria. Mora em\n * {@code domain/exception} pelo mesmo motivo dela: quem procura o grupo é o\n * {@code Produto.criarOpcao}, dentro da raiz.',
    'e o que falta é o grupo — onde a opção nova entraria, ou o que se corrige\n * (ADR-093). Mora em {@code domain/exception} pelo mesmo motivo dela: quem procura o grupo é o\n * {@code Produto}, em {@code criarOpcao} e em {@code corrigirGrupo}.'],
  [C + 'main/' + P + 'domain/exception/GrupoNaoEncontrado.java',
    'a pessoa está criando uma —,', 'a pessoa está criando uma, ou corrigindo o grupo —,'],
  [C + 'test/' + P + 'unit/MarcarDisponibilidadeServiceTest.java', 'sem ALTERAR_PRODUTO é 403', 'sem MARCAR_DISPONIBILIDADE nem ALTERAR_PRODUTO é 403'],
  [C + 'test/' + P + 'integration/MarcacaoDeDisponibilidadeIT.java', 'sem ALTERAR_PRODUTO: 403', 'sem MARCAR_DISPONIBILIDADE nem ALTERAR_PRODUTO: 403'],
];
const S = {};
for (const [p, a, b] of T) {
  S[p] ??= fs.readFileSync(p, 'utf8');
  const n = S[p].split(a).length - 1;
  if (n !== 1) throw new Error(`${p}: casou ${n} — ${a.slice(0, 70)}`);
  S[p] = S[p].replace(a, () => b);
}
if (process.argv[2] === 'confere') { console.log('casam'); process.exit(0); }
for (const [p, t] of Object.entries(S)) fs.writeFileSync(p, t);
console.log(`ok, maos do diff: ${T.length} trocas em ${Object.keys(S).length} arquivos`);
