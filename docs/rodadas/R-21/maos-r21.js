// R-21 v5 — as duas trocas que o Rafael decidiu na aplicação, sobre a proposta já copiada.
// Roda da raiz: node docs/rodadas/R-21/maos-r21.js. Cada troca casa uma vez só, ou nada é escrito.
const fs = require('fs');
const p = 'docs/propostas/o-lancamento-os-vales-o-numero-e-a-exportacao.md';
let s = fs.readFileSync(p, 'utf8');
const trocas = [
  ['que o V8 do `conversa.md` já manda processar de forma idempotente (:441); como criar pedido\né acrescentar, a ADR-057 não dispensa o registro (:29 a :32). Esta proposta não decide o caminho.',
   'que o V8 do `conversa.md` já manda processar de forma idempotente (:441). Esta proposta não decide\no caminho.'],
  ['com uma regra para a loja sem horário — por exemplo, o dia operacional\ndo instante, que é o que a ADR-025 dá a todo o resto.',
   'com uma regra para a loja sem horário, que a ADR escreve sabendo o custo:\no `order` não calcula o dia (ADR-046 §6) e a rota responde 409 a essa loja (ADR-049 §5) — uma das\nduas cede.'],
];
for (const [a, b] of trocas) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error('casou ' + n + ': ' + a.slice(0, 60));
  s = s.replace(a, b);
}
fs.writeFileSync(p, s);
console.log('ok: 2 trocas');
