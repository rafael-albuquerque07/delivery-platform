// R-22 v2 — as três trocas na ADR-091, com o sim do Rafael em 27/12/2026. Roda da raiz, antes do aplica-r22.mjs.
// Cada trecho casa uma vez só; nada é escrito antes de os três casarem.
const fs = require('fs');
const f = 'r22/textos/ADR-091-vende-se-completo.md';
let t = fs.readFileSync(f, 'utf8');
if (t.includes('\r\n')) throw new Error('CRLF em ' + f);
const trocas = [
  ['O pagamento online do 8\nentra antes ou depois da venda, e quem o desenhar decide. *Os números não mudam*, pelo\nmotivo da ADR-075 §2.',
   'O pagamento online do 8\nnão tem lugar marcado nesta ordem: o Rafael o decide na rodada que o desenhar. *Os números não mudam*, pelo\nmotivo da ADR-075 §2.'],
  ['4. **O Pix cai na conta do lojista, e a plataforma só registra**, até um advogado ler o art. 22 da LC 214/2025, o que a\n   proposta fiscal recomenda *"antes de o marco 8 ser desenhado"* (D4). *Decisão do Rafael, de 27/12/2026.* Era a regra R5\n   da proposta, e deixa de ser só dela.',
   '4. **No pagamento online do marco 8, o Pix cai na conta do lojista, e a plataforma só registra**, até um advogado ler o\n   art. 22 da LC 214/2025, o que a proposta fiscal recomenda *"antes de o marco 8 ser desenhado"* (D4). *Decisão do\n   Rafael, de 27/12/2026.* Era a regra R5 da proposta, e deixa de ser só dela. O Pix na entrega, do marco 4, com o QR\n   dinâmico da H5.3, não muda por esta ADR.'],
  ['**Nenhum.** O que esta decisão adia tem gatilho na proposta `pronto-para-vender.md`.',
   '**Nenhum.** O que esta decisão adia tem gatilho na proposta `pronto-para-vender.md`. A leitura do art. 22 se abre com a\nloja do piloto (razão, linha 151): a resposta diz se a Decisão 4 continua, e se o QR do marco 4, que também cria a\ncobrança, pode ser usado por uma loja de verdade.'],
];
for (const [a, b] of trocas) {
  const n = t.split(a).length - 1;
  if (n !== 1) throw new Error(`casou ${n}: ${a.slice(0, 60)}`);
  t = t.replace(a, () => b);
}
fs.writeFileSync(f, t);
console.log('ok: 3 trocas em ' + f);
