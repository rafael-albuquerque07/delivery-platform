// E-13, à mão — roda da raiz, UMA vez, depois das mutações e antes do passo docs: node e13/maos-e13-diff.js
// As correções de texto do revisor-de-diff (B1 a B5, e a nota do 409 no controlador). Nenhuma muda comportamento.
const fs = require('fs');
const B = 'backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/';
const A = 'e13/textos/ADR-094-a-pizza-de-dois-sabores.md';
const T = [
  [B + 'infrastructure/persistence/mapper/CategoriaMapper.java', ` um documento
 * corrompido aqui é defeito nosso, que sai 500 pelo
 * motivo {@code INTEGRIDADE} (ADR-063) — que é o que o {@code DocumentoIlegivel} também
 * daria.
`, ` um documento
 * corrompido aqui é defeito nosso, e sai 500 — pelo motivo {@code INTEGRIDADE} (ADR-063)
 * ou, na regra do meio a meio que o código não conhece, pela
 * {@code IllegalArgumentException}, que não tem tratador. É o status que o
 * {@code DocumentoIlegivel} também daria.
`],
  [B + 'domain/model/RegraDoMeioAMeio.java', 'A tela avisa o lojista do que os Procons dizem dela (ADR-094).',
    'A tela que a oferecer deve avisar o lojista do que os\n     * Procons dizem dela (ADR-094).'],
  [B + 'domain/exception/RegraDoCatalogoViolada.java', 'Regra é 400 com a frase composta a partir dos dados;\n',
    'Regra é 400 — ou 409, nas duas recusas\n * de estado — com a frase composta a partir dos dados;\n'],
  [B + 'infrastructure/persistence/repository/CategoriaRepositorioMongo.java',
    'Renomear a categoria (E-12, ADR-093) grava fora de transação, e\n * aí quem recusa',
    'Renomear a categoria (E-12, ADR-093) e definir o meio a meio\n * dela (E-13, ADR-094) gravam fora de transação, e aí quem recusa'],
  [B + 'api/controller/MeioAMeioController.java', ` * cotação, em {@code outrosSabores}.
 */`, ` * cotação, em {@code outrosSabores}.
 *
 * <p><b>Sem 409 declarado</b> nos dois {@code PUT}, como na correção do cardápio (ADR-093): a gravação
 * concorrente ainda pode dar o do {@code @Version} (ADR-052).
 */`],
  ['e13/aplica-e13.mjs', 'e um 400 de outro item\n  vence os dois;',
    'e um 400 de outro item\n  vence os dois. No mesmo item, não: a escolha diferente só é conferida com os dois sabores à venda e numa seção que os\n  aceita juntos;'],
  [A, 'E a lista do que esgotou sai antes dele.',
    'E a lista do que esgotou sai antes dele. **No\nmesmo item, a escolha diferente é a última conferência:** só se chega a ela com os dois sabores à venda e numa seção que os\naceita juntos.'],
  [A, '3. cada adicional soma inteiro, uma vez. O mesmo adicional nos dois sabores é um só, e vale o maior preço dos dois;',
    '3. cada adicional soma inteiro, uma vez. O mesmo adicional nos dois sabores é um só, e vale o maior preço dos dois. Dito em\n   um só, vale o preço daquele sabor — a borda também;'],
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
