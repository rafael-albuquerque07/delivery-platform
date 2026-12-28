// R-24, à mão — roda da raiz, UMA vez, antes do script: node r24/maos-r24.js
// Duas correções de texto do revisor-de-pacote (C1 e C2). As contagens não mudam.
const fs = require('fs');
const S = 'r24/aplica-r24.mjs';
const T = [
  // C1: quem prova a média por padrão, gravada no banco, é o caso 1
  ['`MeioAMeioIT` — "2 · a loja troca para o mais caro', '`MeioAMeioIT` — "1 · ligada sem dizer a regra, a seção vende pela média: 55 com 85 dá 70, e o segundo sabor vem na linha", "2 · a loja troca para o mais caro'],
  // C2: a decisão de 13/12/2026 não tinha dono em docs/
  ['Rafael decidiu em 13/12/2026 que o 3 espera o 1 e o 2 fecharem.\n', 'Rafael decidiu em 13/12/2026 que o 3 espera o 1 e o 2 fecharem — decisão que não estava em \\`docs/\\`, e fica escrita aqui.\n'],
];
let s = fs.readFileSync(S, 'utf8');
for (const [a, b] of T) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`casou ${n} — ${a.slice(0, 70)}`);
  s = s.replace(a, () => b);
}
fs.writeFileSync(S, s);
console.log(`ok, maos: ${T.length} trocas em 1 arquivo do pacote`);
