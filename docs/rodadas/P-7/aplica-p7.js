// P-7 — roda da raiz do repositório: node p7/aplica-p7.js DD/MM/AAAA
// Cada trecho antigo tem de ocorrer exatamente uma vez; se um falhar, nada é escrito.
const fs = require('fs');
const data = process.argv[2];
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
const dir = 'docs/architecture/decisions';
const adr025 = fs.readdirSync(dir).filter((f) => f.startsWith('ADR-025-')).map((f) => dir + '/' + f);
if (adr025.length !== 1) throw new Error('ADR-025: ' + adr025.length);

const trocas = {
  'docs/PRD.md': [
    ['  - *Verificável:* QUANDO um pedido é confirmado, O SISTEMA DEVE exibir numa tela própria, para a produção, os itens congelados, com as opções escolhidas. *Decisão do Rafael, 18/11/2026.*\n',
     '  - *Verificável:* QUANDO um pedido é confirmado, O SISTEMA DEVE exibir numa tela própria, para a produção, os itens congelados, com as opções escolhidas. *Decisão do Rafael, 18/11/2026.*\n' +
     '  - *Verificável:* QUANDO o atendente toca em imprimir num pedido confirmado, O SISTEMA DEVE oferecer a **comanda da cozinha** — o número do pedido no dia, a hora, os itens e as opções escolhidas, sem preço — e, se a modalidade for entrega, a **via do entregador** — o número, o nome e o telefone do cliente, o endereço e o bairro, o valor a cobrar (`totalEfetivo`), o método de pagamento e o troco —, nas larguras de 58 e de 80 mm, pela janela de impressão do navegador e por impressora térmica Bluetooth no Chrome do Android; as duas vias trazem *"NÃO É DOCUMENTO FISCAL"*. *Decisão do Rafael, 20/11/2026: imprimir a comanda e a via do entregador. As larguras de 58 e 80 mm, os campos de cada via e o aviso "NÃO É DOCUMENTO FISCAL" são proposta da P-7, aceita em ' + data + '.*\n'],
  ],
  'docs/dominio/pedido.md': [
    ['máquina por seis sem acrescentar uma regra.\n',
     'máquina por seis sem acrescentar uma regra.\n\n' +
     '**`numeroSequencialNaLoja` reinicia a cada dia operacional** (ADR-025, emenda de ' + data + '):\n' +
     '#1, #2… por loja e por dia, para gente ler na comanda e na via do entregador. O pedido é único\n' +
     'pelo `id`; o número é único por loja e por `diaOperacional`.\n'],
    ['- **Numeração sequencial por loja** — reinicia diariamente? por ano? Precisa ser\n' +
     '  decidido antes do `order-service`, e não foi. **Pendência.**\n' +
     '  A ADR-025 fixa **qual** dia — o `diaOperacional` do estabelecimento —, mas não\n' +
     '  decide se reinicia.\n', ''],
  ],
  [adr025[0]]: [
    ['abertura por dia operacional, não um por transição\n',
     'abertura por dia operacional, não um por transição · **emendada em ' + data + '**: a numeração\n' +
     'reinicia a cada dia operacional (P-7)\n'],
    ['nunca. Continua sendo decisão de produto, com prazo no marco 3.\n',
     'nunca. Continua sendo decisão de produto, com prazo no marco 3.\n\n' +
     '## Emenda de ' + data + ', P-7 — a numeração reinicia a cada dia operacional\n\n' +
     'A pendência acima fica fechada: o `numeroSequencialNaLoja` reinicia a cada `diaOperacional` da\n' +
     'loja. Decisão do Rafael, para a comanda da cozinha e a via do entregador (PRD, H4.1): número\n' +
     'curto, para gente ler. O pedido continua único pelo `id`, e o número é único por loja e por dia\n' +
     'operacional (`pedido.md` §1). O corpo fica como está.\n'],
  ],
};

const saida = {};
for (const [f, lista] of Object.entries(trocas)) {
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('\r\n')) throw new Error(f + ': CRLF');
  for (const [a, b] of lista) {
    const n = s.split(a).length - 1;
    if (n !== 1) throw new Error(`${f}: "${a.slice(0, 60)}" ocorre ${n} vez(es)`);
    s = s.replace(a, () => b);
  }
  saida[f] = s;
}
for (const [f, s] of Object.entries(saida)) fs.writeFileSync(f, s);
console.log('ok:', Object.keys(saida).length, 'arquivos,',
  Object.values(trocas).reduce((n, l) => n + l.length, 0), 'trocas');
