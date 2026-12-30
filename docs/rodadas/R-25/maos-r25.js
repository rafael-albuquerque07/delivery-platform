// R-25 — os consertos do pacote, antes de o script rodar: node r25/maos-r25.js
// As quatro respostas do Rafael (30/12/2026), os consertos de texto do revisor-de-pacote,
// e os dois acréscimos que o Rafael pediu no mesmo dia.
// Cada trecho casa uma vez só, e nada é escrito antes de todos casarem.
const fs = require('node:fs');
const S = 'r25/aplica-r25.mjs';
const A5 = 'r25/ADR-095-encerrar-o-pedido-e-um-toque.md';
const A6 = 'r25/ADR-096-a-loja-serve-no-local-e-a-mesa-tem-uma-conta.md';
const AP = 'r25/APLICAR-r25-v1-encerrar-com-um-toque-e-a-conta-da-mesa.md';
const saida = {};
let n = 0;
const troca = (p, a, b) => {
  saida[p] ??= fs.readFileSync(p, 'utf8');
  const c = saida[p].split(a).length - 1;
  if (c !== 1) throw new Error(`${p}: casou ${c} — ${a.slice(0, 80)}`);
  saida[p] = saida[p].replace(a, () => b);
  n += 1;
};

// ── 1 · a lista mostra só o que o estado permite
troca(S, 'de qualquer status e de qualquer dia, o mais antigo primeiro, com o encerrar e o cancelar em cada um; e,',
  'de qualquer status e de qualquer dia, o mais antigo primeiro, oferecendo em cada um só o que a tabela de transições permite no estado dele: encerrar, cancelar ou registrar a tentativa frustrada; o pedido de mesa se encerra pela conta (H5.4); e,');
troca(A5, 'o mais antigo primeiro, com os mesmos botões e o\ncancelar em cada um. Abre a qualquer hora.',
  'o mais antigo primeiro. Cada um mostra só o\nque a tabela de transições permite no estado dele: os mesmos botões, o cancelar ou a tentativa frustrada. O pedido de mesa se\nencerra pela conta (ADR-096). Abre a qualquer hora.');

// ── 2 · o toque no Pix usa a liquidação que nasceu com a cobrança
troca(A5, '- **o Pix continua confirmado só pelo provedor.** O toque registra `AGUARDANDO_CONFIRMACAO`, e isso não impede concluir\n  (`pedido.md` §7, regra 1).',
  '- **o Pix continua confirmado só pelo provedor.** A liquidação dele nasce com a cobrança, em `AGUARDANDO_CONFIRMACAO` (ADR-023,\n  passo 4), e o toque não grava outra: conclui com a que existe, confirmada ou não. O `pedido.md` §7 diz isso da T19; esta ADR o\n  estende à T22 e à T24.');
troca(A5, 'sem reabrir o pedido nem apagar o que foi registrado.',
  'sem reabrir o pedido nem apagar o que foi registrado; e o que o toque em Pix faz quando não há\ncobrança criada.\n\n**A primeira rodada que desenhar o marco 5.** Ela resolve a ordem entre os dois marcos: o 5 entrega o despacho, e a T16 pede\njornada aberta, que é do marco 6 (H7.1).');
troca(S, "'como se corrige a forma de pagamento de um pedido já encerrado, no `pedido.md`'",
  "'como se corrige a forma de pagamento de um pedido já encerrado, e o toque em Pix sem cobrança criada, no `pedido.md`'");
troca(S, 'DEVE gravar a liquidação, com o valor devido e a forma do botão, e concluir',
  'DEVE gravar a liquidação, com o valor devido, a forma do botão e o responsável pela custódia — no Pix, usar a que nasceu com a cobrança —, e concluir');

// ── 3 · a entrega, a partir do marco 6
troca(A5, 'É o marco da liquidação. No marco 3 os pedidos acumulam na fila, como a ADR-086 §4 já diz.',
  'É o marco da liquidação. No marco 3 os pedidos acumulam na fila, como a ADR-086 §4 já diz.\n\n**No marco 4 o toque encerra a retirada e a conta da mesa.** O pedido de entrega só se conclui depois da T16, que pede entrega\natribuída (marco 5) e jornada aberta (marco 6): o toque o alcança a partir do marco 6. *O Rafael aceitou isso em 30/12/2026.*\n\nO marco 5 entrega o despacho, e a T16 pede jornada aberta, que é do marco 6 (H7.1). A primeira rodada que desenhar o marco 5\nresolve essa ordem.');
troca(S, 'à parte, pagar em duas formas, outro valor e não recebido.\n',
  'à parte, pagar em duas formas, outro valor e não recebido. *Para o pedido de entrega, entra a partir do marco 6* (ADR-095).\n');

// ── 4 · o que as rodadas de construir a conta respondem
troca(A6, 'e o que acontece com o pedido cancelado depois de uma pessoa já ter pago a parte dela.',
  'o que acontece com o pedido cancelado depois de uma pessoa já ter pago a parte dela; o que acontece\nse a mesa quer pagar com um pedido ainda na cozinha, e a loja em que se paga antes de comer; onde se registra o recebimento da taxa de serviço, que não é de pedido nenhum e\nnão pode virar `Devolucao`; e a que se liga a cobrança Pix de uma parte da conta, se a cobrança é de um pedido só (`pagamento.md`\n§2 e B1).');
troca(S, 'a conta é da fatia 4b.\n', 'a conta é da fatia 4b.\n  O que falta responder para receber e fechar a conta está na ADR-096, nas Consequências.\n');

// ── 5 · só texto
troca(S, 'O que uma mesa pediu e ainda não pagou:', 'O que uma mesa pediu e falta pagar:');
troca(A6, 'pedidos da mesa que ainda não foram pagos', 'pedidos da mesa que falta pagar');
troca(S, 'e a cotação não a recebe. O consumo no\nlocal não tem', 'e a cotação não a recebe; e todo item\nvendável é vendável nas três. O consumo no local não tem');
troca(S, "**Não existe campo \\`modalidadesAceitas\\`.**`);\n",
  "**Não existe campo \\`modalidadesAceitas\\`.**`);\ntroca('docs/dominio/estabelecimento.md', 'uma loja que não entrega nem deixa retirar não opera. E\\n', 'uma loja que não entrega, não deixa retirar nem\\nserve no local não opera. E\\n');\ntroca(PRD, '- Momento do pagamento: online, na entrega ou na retirada\\n', '- Momento do pagamento: online, na entrega, na retirada ou na conta da mesa\\n');\ntroca(PRD, '| Online, na entrega ou na retirada |', '| Online, na entrega, na retirada ou na conta da mesa |');\ntroca('docs/dominio/liquidacao.md', 'Nem venda de balcão sem pedido. O fechamento', 'Nem venda de balcão sem pedido, nem conta de mesa (ADR-096). O fechamento');\n");

// ── 6 · o segundo gatilho da ADR-095, pedido pelo Rafael em 30/12/2026: a linha 162 e as contas
troca(S, 'if (g95.length !== 1 || g96.length !== 2)', 'if (g95.length !== 2 || g96.length !== 2)');
troca(S, "'as respostas do contador, na ADR-096'],\n", "'as respostas do contador, na ADR-096'],\n  ['ADR-095, seção \"Gatilho escrito\"', g95[1],\n    'nenhum documento desenha o marco 5. **Reverifica com:** `ls docs/marcos` — medido em ' + data + ', na R-25: do marco 1 ao 3',\n    'a ordem entre o despacho e a jornada aberta, escrita na ADR do marco 5'],\n");
troca(S, 'a ADR-096 — linha 161) | **+${Number(ms[1]) + 1}**', 'a ADR-096 — linha 161 —, e a ADR-095 — linha 162) | **+${Number(ms[1]) + 2}**');
troca(S, "\\*\\*(\\d+)\\*\\* \\|/, 4, 'as que contam')", "\\*\\*(\\d+)\\*\\* \\|/, 5, 'as que contam')");
troca(S, "'**A tabela tem 161 linhas numeradas:** as ' + (c + 4)", "'**A tabela tem 162 linhas numeradas:** as ' + (c + 5)");
troca(S, 'contam ${c} → ${c + 4}; numeradas 157 → 161', 'contam ${c} → ${c + 5}; numeradas 157 → 162');
troca(AP, '16 arquivos, 45 trocas; recorte 127 → 130; vindas 70 → 73; contam 154 → 158; numeradas 157 → 161', '16 arquivos, 49 trocas; recorte 127 → 130; vindas 70 → 73; contam 154 → 159; numeradas 157 → 162');
troca(AP, 'as linhas 158 a 161 e as contas', 'as linhas 158 a 162 e as contas');
troca(AP, '130 · 28 · 161', '130 · 28 · 162');

for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
console.log(`ok: ${Object.keys(saida).length} arquivos, ${n} trocas`);
