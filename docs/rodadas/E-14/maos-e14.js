// E-14, à mão — roda da raiz, UMA vez, antes do primeiro passo: node e14/maos-e14.js
// Três correções de texto do revisor-de-pacote (C1 a C3), todas no passo docs. Nenhuma muda código.
const fs = require('fs');
const S = 'e14/aplica-e14.mjs';
const G = 'e14/APLICAR-e14-v1-a-borda-pelo-maior-preco.md';
const T = [
  [S, '**O desconto não muda** (passo 4): cada sabor que tem a opção desconta a parte do valor dele.\n',
    `**O desconto não muda** (passo 4): cada sabor que tem a opção desconta a parte do valor dele. Se a mesma opção soma em um sabor
e desconta no outro, valem as duas contas: soma inteiro o preço de um, e desconta a parte do outro (escolha da rodada).
`],
  [S, '// a armadilha que a E-3b deixou velha\n', `troca('docs/dominio/pedido.md', 'e a regra da conta (ADR-094) |', 'e a regra da conta (ADR-094); as opções escolhidas não bastam para refazer o preço (ADR-086, emenda da E-14) |');

// o cabeçalho do razão
troca('docs/dividas.md', '. Este arquivo é', ', e na E-14, sobre \`' + commit + '\` mais as emendas de ' + data + ' às ADRs 086 e 094. Este arquivo é');

// a armadilha que a E-3b deixou velha
`],
  [G, 'ok, docs: 5 arquivos, 8 trocas;', 'ok, docs: 7 arquivos, 10 trocas;'],
  [G, '| `catalogo.md` | a conta do meio a meio |\n', '| `catalogo.md`, `pedido.md` | a conta do meio a meio; o que o pedido tem de congelar |\n| `dividas.md` | só o cabeçalho: a E-14 e o commit de partida |\n'],
];
const O = {};
for (const [p, a, b] of T) {
  O[p] ??= fs.readFileSync(p, 'utf8');
  const n = O[p].split(a).length - 1;
  if (n !== 1) throw new Error(`${p}: casou ${n} — ${a.slice(0, 70)}`);
  O[p] = O[p].replace(a, () => b);
}
for (const p in O) fs.writeFileSync(p, O[p]);
console.log(`ok, maos: ${T.length} trocas em ${Object.keys(O).length} arquivos do pacote`);
