// E-13, à mão — roda da raiz, UMA vez, depois do passo testes: node e13/maos-e13-teste.js
// O MeioAMeioIT 8 era instável: as duas pizzas nasciam com a mesma ordem, e a listagem desempata pelo id, que é
// sorteado. Cada pizza ganha a sua ordem. Só o teste muda, no repositório e no pacote.
const fs = require('fs');
const IT = 'backend/services/catalog-service/src/test/java/com/deliveryplatform/catalog/integration/MeioAMeioIT.java';
const T = [
  ['calabresa = pizza("Calabresa", "40.00", "15.00");', 'calabresa = pizza(loja, "Calabresa", 0, "40.00", "15.00");'],
  ['camarao = pizza("Camarão", "60.00", "25.00");', 'camarao = pizza(loja, "Camarão", 1, "60.00", "25.00");'],
  ['pizza(vizinha, "Portuguesa", "50.00"', 'pizza(vizinha, "Portuguesa", 0, "50.00"'],
  ['pizza(UUID.randomUUID(), "Portuguesa", "50.00"', 'pizza(UUID.randomUUID(), "Portuguesa", 0, "50.00"'],
  [`    private Produto pizza(String nome, String base, String grande) {
        return pizza(loja, nome, base, grande);
    }

    private Produto pizza(UUID daLoja, String nome, String base, String grande) {
`, `    /** A ordem é de cada pizza: com a mesma, a listagem desempata pelo id, que é sorteado. */
    private Produto pizza(UUID daLoja, String nome, int ordem, String base, String grande) {
`],
  ['Precos.reais(base), ModoDeControle.QUALITATIVO, 0);', 'Precos.reais(base), ModoDeControle.QUALITATIVO,\n                ordem);'],
];
const S = {};
for (const p of [IT, 'e13/novos/' + IT]) {
  let s = fs.readFileSync(p, 'utf8');
  for (const [a, b] of T) {
    const n = s.split(a).length - 1;
    if (n !== 1) throw new Error(`${p}: casou ${n} — ${a.slice(0, 70)}`);
    s = s.replace(a, () => b);
  }
  S[p] = s;
}
if (process.argv[2] === 'confere') { console.log('casam'); process.exit(0); }
for (const p in S) fs.writeFileSync(p, S[p]);
console.log(`ok, maos do teste: ${T.length} trocas em ${Object.keys(S).length} arquivos`);
