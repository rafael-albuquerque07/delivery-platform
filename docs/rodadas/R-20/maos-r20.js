// R-20 v7 — as três trocas que o Rafael decidiu na aplicação, sobre a proposta já copiada.
// Roda da raiz: node docs/rodadas/R-20/maos-r20.js. Cada troca casa uma vez só, ou nada é escrito.
const fs = require('fs');
const p = 'docs/propostas/o-harness-do-assistente.md';
let s = fs.readFileSync(p, 'utf8');
const trocas = [
  ['O escalonamento não fica só com o modelo: o botão do G1, o contador do G2,\na comparação do G3 e o piso do G4 não passam por ele (§6, :176 a :179). **O que não está escrito é o que segura o resto:** a detecção do G1 no\ntexto e a camada do modelo que *também* escalona (:195), que a mensagem pode tentar calar; a persona da H9.3; e o texto\nda 3.1.',
   'O escalonamento não fica só com o modelo: o botão do G1 (:176), a comparação do G3, *"no sistema"*\n(:178), e o piso do G4, *"independente"* da interpretação (:190 a :193), não passam por ele. O\ncontador do G2 fica na conversa (:177), e o §6 não diz o que conta como tentativa sem resolver.\n**O que não está escrito é o que segura o resto:** a detecção do G1 no texto, o contador do G2 e a\ncamada do modelo que *também* escalona (:195), que a mensagem pode tentar calar; a persona da H9.3;\ne o texto da 3.1.'],
  ['nem no `docs/operacao` — os lugares onde este projeto decide.', 'nem no `docs/operacao` — os quatro lugares que a busca percorre.'],
  ['| `conversa.md` §12; ADR-013 §3; V9 |', '| `conversa.md` §12; ADR-013 §4; V9 |'],
];
for (const [a, b] of trocas) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error('casou ' + n + ': ' + a.slice(0, 60));
  s = s.replace(a, b);
}
fs.writeFileSync(p, s);
console.log('ok: 3 trocas');
