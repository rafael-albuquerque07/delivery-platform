const fs = require('fs');
const D = process.argv[2];
const dir = 'docs/architecture/decisions';
const a86 = dir + '/' + fs.readdirSync(dir).find(f => f.startsWith('ADR-086-'));
const trocas = {
  [a86]: [
    ['· **emendada em 23/11/2026**: a fatia 3 decidida (M3-3)\n',
     '· **emendada em 23/11/2026**: a fatia 3 decidida (M3-3) · **emendada em ' + D + '**: a impressão entra no marco 3 (P-7)\n'],
  ],
  [dir + '/README.md']: [
    ['um evento de abertura por dia operacional — ADR-046) |',
     'um evento de abertura por dia operacional — ADR-046) · **emendada** (' + D + ': a numeração reinicia a cada dia operacional) |'],
    ['· **emendada** (23/11/2026: a fatia 3 decidida) |',
     '· **emendada** (23/11/2026: a fatia 3 decidida) · **emendada** (' + D + ': a impressão entra no marco 3) |'],
  ],
  ['docs/marcos/marco-3.md']: [
    ['| 4.1d | Impressão ou exibição do pedido para a produção | | — |',
     '| 4.1d | Impressão ou exibição do pedido para a produção | 5 · 6 · 6b | — |'],
  ],
};
const emenda = '\n## Emenda de ' + D + ', P-7 — a impressão entra no marco 3\n\n' +
  'A fatia 6 ganha a impressão pela janela do navegador: a comanda da cozinha e a via do\n' +
  'entregador, por um botão no pedido, nas larguras de 58 e de 80 mm (PRD, H4.1, o segundo sub-item\n' +
  'da 4.1d). Uma **fatia 6b**, entre a 6 e a 7, imprime as mesmas vias numa térmica Bluetooth pelo\n' +
  'Chrome do Android — Web Bluetooth e comandos ESC/POS; no iPhone, só o navegador. Decisão do\n' +
  'Rafael, 20/11/2026. As vias saem dos dados do pedido; que rota os serve, a fatia 4 ou a 5 decide.\n' +
  'O corpo fica como está.\n';
const saida = {};
for (const [f, lista] of Object.entries(trocas)) {
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('\r\n')) throw new Error(f + ': CRLF');
  for (const [a, b] of lista) {
    const n = s.split(a).length - 1;
    if (n !== 1) throw new Error(`${f}: "${a.slice(0, 60)}" ocorre ${n} vez(es)`);
    s = s.replace(a, () => b);
  }
  if (f === a86) s = s.replace(/\n*$/, '\n') + emenda;
  saida[f] = s;
}
for (const [f, s] of Object.entries(saida)) fs.writeFileSync(f, s);
console.log('ok:', Object.keys(saida).length, 'arquivos');
