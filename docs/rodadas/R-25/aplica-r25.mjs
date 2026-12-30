// R-25 v1 — roda da raiz do repositório, uma vez:
//   node r25/aplica-r25.mjs DD/MM/AAAA <commit-de-partida>
// Cada troca casa uma vez só, e nada é escrito antes de todas casarem.
import fs from 'node:fs';
const [data, commit] = process.argv.slice(2);
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida');
const saida = {};
let trocas = 0;
const ler = (p) => {
  if (!(p in saida)) saida[p] = fs.readFileSync(p, 'utf8');
  if (saida[p].includes('\r\n')) throw new Error('CRLF em ' + p);
  return saida[p];
};
const troca = (p, a, b) => {
  const n = ler(p).split(a).length - 1;
  if (n !== 1) throw new Error(`${p}: casou ${n} — ${a.slice(0, 80)}`);
  saida[p] = saida[p].replace(a, () => b);
  trocas += 1;
};
const AD = 'docs/architecture/decisions/';
const IDX = AD + 'README.md';
const PRD = 'docs/PRD.md';
const D = 'docs/dividas.md';
const M3 = 'docs/marcos/marco-3.md';
const acha = (n) => {
  const f = fs.readdirSync(AD).filter((x) => x.startsWith(`ADR-${n}-`));
  if (f.length !== 1) throw new Error(`ADR-${n}: ${f.length} arquivos`);
  return AD + f[0];
};
const linhaDe = (p, c) => {
  const l = ler(p).split('\n').filter((x) => x.startsWith(`| ${c} | `));
  if (l.length !== 1) throw new Error(`${p}, ${c}: ${l.length}`);
  return l[0];
};
const nova = (nome) => {
  const de = `r25/${nome}`;
  const p = AD + nome;
  if (fs.existsSync(p)) throw new Error('já existe: ' + p);
  const t = fs.readFileSync(de, 'utf8').replaceAll('{{DATA}}', data);
  if (t.includes('\r\n')) throw new Error('CRLF em ' + de);
  saida[p] = t;
  trocas += 1;
  return p;
};
// a ADR-009 e a 024 têm o Status sem o traço, e o da 009 quebra em duas linhas: a marca vai no fim do parágrafo
const emenda = (n, titulo, corpo) => {
  const p = acha(n);
  const linhas = ler(p).split('\n');
  const i = linhas.findIndex((x) => /^(- )?\*\*Status:\*\* /.test(x));
  if (i < 0) throw new Error('Status da ' + n);
  let f = i;
  while (linhas[f + 1] !== '' && !/^(- )?\*\*/.test(linhas[f + 1])) f += 1;
  linhas[f] += ' · **emendada em ' + data + '**: ' + titulo + ' (R-25)';
  saida[p] = linhas.join('\n').replace(/\n*$/, '\n') + '\n## Emenda de ' + data + ', R-25 — ' + titulo + '\n\n' + corpo;
  trocas += 2;
  troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${titulo} — R-25) |`));
};

// ── as duas ADRs ────────────────────────────────────────────────────────────────────────────────
const antes = fs.readdirSync(AD).filter((f) => /^ADR-\d{3}-.*\.md$/.test(f)).length;
if (antes !== 93) throw new Error('arquivos de ADR antes: ' + antes + ', e não 93 (91 escritas e duas sem objeto)');
const A95 = nova('ADR-095-encerrar-o-pedido-e-um-toque.md');
const A96 = nova('ADR-096-a-loja-serve-no-local-e-a-mesa-tem-uma-conta.md');
const l94 = linhaDe(IDX, '094');
troca(IDX, l94, l94
  + '\n| 095 | Encerrar o pedido é um toque, e o que ficou aberto aparece quando a loja fecha | ✅ aceita |'
  + '\n| 096 | A loja serve no local, e a mesa tem uma conta | ✅ aceita · **emenda a 009, a 024, a 028 e a 086** |');
troca(IDX, '**Noventa e uma escritas, duas sem objeto', '**Noventa e três escritas, duas sem objeto');

// ── as emendas ──────────────────────────────────────────────────────────────────────────────────
emenda('009', 'a modalidade ganha o consumo no local', `**A árvore do \`Pedido\` diz \`modalidade ENTREGA | RETIRADA\`, e passam a ser três** (ADR-096): entra o consumo no local. O momento
do pagamento dele é a conta da mesa, e o nome desse valor a fatia 4 da ADR-086 escreve.

**A taxa de serviço da mesa não é o \`serviceFee\` que esta ADR tirou.** Aquele era comissão da plataforma sobre a venda, e continua
fora. Esta é cobrada pela loja, e a plataforma não recebe nada dela. Mora na conta da mesa, e não no pedido.
`);
emenda('024', 'são três modalidades, e o preço continua um só', `O Contexto diz *"São **duas** modalidades, não três"* e *"Não há consumo no local, não há comanda de mesa, não há taxa de
serviço"*. **Era verdade até a ADR-096**, decisão do Rafael: a loja pode servir no local, com a conta da mesa.

**A decisão desta ADR não muda, e vale para as três:** o preço não varia por modalidade, e a cotação não a recebe; e todo item
vendável é vendável nas três. O consumo no local não tem desconto de retirada nem taxa de entrega. A taxa de serviço é da conta da mesa, e não do preço do item.
`);
emenda('028', 'o consumo no local não tem pedido mínimo', `A terceira modalidade (ADR-096) entra na matriz com o mínimo **sempre em zero**, e a loja não o muda. O mínimo é cobrado a cada
pedido, e na mesa cada vez que se pede é um pedido novo: um mínimo recusaria o refrigerante de quem já pediu duas pizzas. Para a
entrega e a retirada, nada muda.
`);
emenda('086', 'o consumo no local entra nas fatias, e a fatia 4 decide o aceite automático', `**O consumo no local** (ADR-096) entra no marco 3 por decisão do Rafael, e as fatias não mudam de número:

| Onde | O que entra |
|---|---|
| **antes da fatia 4** | a loja oferece o consumo no local e diz a taxa de serviço, no \`merchant\` e nas telas de cadastro e de configurar |
| **fatia 4** | o \`Pedido\` nasce com as três modalidades |
| **fatia 4b**, entre a 4 e a 5 | a conta da mesa, no \`order\`: abrir, somar pedidos, ler o total |
| **fatias 5, 6 e 6b** | a mesa na fila, a tela das mesas, e a mesa na comanda da cozinha |

**A conta não cabe antes da fatia 4**, porque é feita de pedidos. **O §4 continua valendo:** no marco 3 nenhum pedido termina com
sucesso, e a conta também não. Pagar e fechar a conta é do marco 4 (PRD, H5.4).

**Gatilho escrito:** a primeira rodada que desenhar a fatia 4. Aí ela decide se a loja pode ligar o **aceite automático**, em que o
pedido novo já entra confirmado. *O Rafael quer a opção; a decisão é da fatia 4.* O que ela precisa responder:

- **o \`pedido.md\` chama \`CONFIRMADO\` de ato humano.** Com a opção ligada, o ato é o de quem a ligou, e o registro diz isso;
- **a guarda da T02 continua:** com a loja fechada, o pedido espera uma pessoa;
- **o som e o destaque da H4.1 vão *"até alguém confirmar o pedido (T02)"*.** Sem esse toque, é preciso dizer quando o destaque sai;
- **o pedido que o atendente lança** (H4.5) hoje também espera a T02;
- **recusar deixa de ser possível:** depois do aceite, a saída é cancelar com motivo (T11).
`);

// ── o PRD ───────────────────────────────────────────────────────────────────────────────────────
troca(PRD, '| Maturidade digital | Opera pelo celular; raramente usa computador |', '| Como serve | Entrega, retirada e consumo no local — os três, ou os que a loja escolher (ADR-096) |\n| Maturidade digital | Opera pelo celular; raramente usa computador |');
troca(PRD, 'primeira porta por onde um pedido nasce, e entra com o marco 3, antes do 7a (ADR-083).\n', `primeira porta por onde um pedido nasce, e entra com o marco 3, antes do 7a (ADR-083).

**H4.6** Como atendente, quero abrir a conta de uma mesa e ir somando os pedidos dela, para que quem come na loja peça quantas vezes quiser e pague no fim.
- A loja escolhe oferecer o consumo no local, ao lado da entrega e da retirada, com as formas de pagamento dele e a taxa de serviço, se cobrar
  - *Verificável:* QUANDO a loja liga o consumo no local, O SISTEMA DEVE exigir ao menos uma forma de pagamento para ele, e a taxa de serviço DEVE nascer em zero; e ENQUANTO ele estiver desligado, O SISTEMA DEVE recusar conta e pedido nessa modalidade.
- O atendente abre a conta com o nome ou o número da mesa
  - *Verificável:* QUANDO o atendente abre a conta de uma mesa que já tem conta aberta, O SISTEMA DEVE mostrar a que existe, e NÃO DEVE abrir outra.
- Cada vez que a mesa pede é um pedido novo, somado à conta, e ele vai para a mesma fila da cozinha com a mesa à vista
  - *Verificável:* QUANDO o atendente lança um pedido na conta, O SISTEMA DEVE criá-lo pela T01, sem endereço, sem taxa de entrega, sem desconto de retirada e sem pedido mínimo, e DEVE mostrar a mesa na fila, na tela da produção e na comanda da cozinha.
- A conta mostra, a qualquer hora, os pedidos, o subtotal, a taxa de serviço numa linha própria e o total
  - *Verificável:* QUANDO um pedido da conta é cancelado, O SISTEMA DEVE tirá-lo do subtotal e da taxa, e DEVE continuar mostrando-o, marcado.
- *Entra a partir do marco 3* (ADR-096); pagar e fechar a conta é a H5.4

A H4.6 se soma à H1.2, que o marco 1 entrega com a entrega e a retirada.
`);
troca(PRD, '- Não recebido é registro válido e explícito, nunca ausência de registro\n', `- Não recebido é registro válido e explícito, nunca ausência de registro
- Encerrar o pedido é um toque: cada forma de pagamento é um botão, e o toque registra o pagamento e encerra (ADR-095)
  - *Verificável:* QUANDO o atendente toca numa forma de pagamento de um pedido que pode ser concluído, O SISTEMA DEVE gravar a liquidação, com o valor devido, a forma do botão e o responsável pela custódia — no Pix, usar a que nasceu com a cobrança —, e concluir o pedido na mesma transação; DEVE destacar a forma que o cliente declarou; e DEVE oferecer, à parte, pagar em duas formas, outro valor e não recebido. *Para o pedido de entrega, entra a partir do marco 6* (ADR-095).
- Os pedidos que ficaram abertos aparecem numa lista só, e o painel avisa quando a loja fecha (ADR-095)
  - *Verificável:* QUANDO o atendente abre a lista, O SISTEMA DEVE mostrar todos os pedidos da loja que não terminaram, de qualquer status e de qualquer dia, o mais antigo primeiro, oferecendo em cada um só o que a tabela de transições permite no estado dele: encerrar, cancelar ou registrar a tentativa frustrada; o pedido de mesa se encerra pela conta (H5.4); e, QUANDO a loja fecha pelo horário e sobra algum, O SISTEMA DEVE destacar quantos são, sem impedir nada.
`);
troca(PRD, '- A tela do entregador mostra a situação de forma inequívoca, sem texto ambíguo\n', `- A tela do entregador mostra a situação de forma inequívoca, sem texto ambíguo

**H5.4** Como atendente, quero fechar a conta da mesa e receber de uma ou de várias pessoas.
- A conta pode ser dividida entre as pessoas da mesa
  - *Verificável:* QUANDO a conta é dividida, a soma das partes DEVE ser igual ao total da conta, até o centavo; e cada parte DEVE ter a sua forma de pagamento, pelo mesmo toque da H5.1.
- A taxa de serviço pode sair da conta, se o cliente não quiser pagá-la
  - *Verificável:* QUANDO o atendente tira a taxa, O SISTEMA DEVE recalcular o total antes de receber, e DEVE guardar que ela foi tirada e por quem.
- A conta só fecha com tudo registrado, e os pedidos dela terminam juntos
  - *Verificável:* ENQUANTO faltar parte sem registro de pagamento, ou de não recebido, O SISTEMA NÃO DEVE fechar a conta nem concluir pedido nenhum dela; e, QUANDO fecha, DEVE concluir todos na mesma transação.
- *Entra a partir do marco 4* (ADR-096)
`);
troca(PRD, 'não gera lançamento. O total do estabelecimento — entrega, retirada e balcão\n', 'não gera lançamento, nem a conta da mesa. O total do estabelecimento — entrega, retirada, balcão e mesa\n');
troca(PRD, '| Operação em múltiplas cidades ou regiões |', '| Mapa de mesas, reserva, juntar mesas e trocar de mesa | A conta da mesa (H4.6 e H5.4) atende quem come na loja; o resto espera uma loja pedir |\n| Operação em múltiplas cidades ou regiões |');
troca(PRD, '| Receber e acompanhar pedidos numa tela | H4.1, H4.4, H4.5 |', '| Receber e acompanhar pedidos numa tela, e somar a conta da mesa | H4.1, H4.4, H4.5, H4.6 |');
troca(PRD, '| Registrar como cada pedido foi pago de verdade | H5.1, H5.2, H5.3 |', '| Registrar como cada pedido foi pago de verdade, e fechar a conta da mesa | H5.1, H5.2, H5.3, H5.4 |');
troca(PRD, 'Nenhuma entrega ou retirada é concluída sem liquidação registrada,', 'Nenhuma entrega, retirada ou conta de mesa é concluída sem liquidação registrada,');
troca(PRD, '| **Modalidade** | Entrega ou retirada no balcão |', '| **Modalidade** | Entrega, retirada no balcão ou consumo no local |\n| **Conta da mesa** | O que uma mesa pediu e falta pagar: um ou mais pedidos, e a taxa de serviço |');

// ── o marco 3 ───────────────────────────────────────────────────────────────────────────────────
troca(M3, '*"Receber e acompanhar pedidos numa tela"* · **as histórias:** H4.1, H4.4 e\nH4.5, e os critérios', '*"Receber e acompanhar pedidos numa tela, e somar a conta da mesa"* · **as histórias:** H4.1, H4.4,\nH4.5 e H4.6, e os critérios');
troca(M3, '**Estado:** 15 critérios; 1 anotado; 14 contam;', '**Estado:** 19 critérios; 1 anotado; 18 contam;');
const b = linhaDe(M3, '4.5f');
troca(M3, b, b + `
| 4.6a | A loja escolhe oferecer o consumo no local, ao lado da entrega e da retirada, com as formas de pagamento dele e a taxa de serviço, se cobrar | antes da 4 · 4 | — | — | — | — |
| 4.6b | O atendente abre a conta com o nome ou o número da mesa | 4b · 6 | — | — | — | — |
| 4.6c | Cada vez que a mesa pede é um pedido novo, somado à conta, e ele vai para a mesma fila da cozinha com a mesa à vista | 4 · 4b · 5 · 6 · 6b | — | — | — | — |
| 4.6d | A conta mostra, a qualquer hora, os pedidos, o subtotal, a taxa de serviço numa linha própria e o total | 4b · 6 | — | — | — | — |`);

// ── o domínio, o CLAUDE.md e o README ───────────────────────────────────────────────────────────
troca('docs/dominio/pedido.md', '- **Política de quantas tentativas de entrega.**', `- **O consumo no local e a conta da mesa** (ADR-096). As árvores e as tabelas acima têm duas
  modalidades. A terceira, os estados do pedido servido na mesa e a ligação dele com a conta, a
  fatia 4 escreve aqui, antes da primeira migration; a conta é da fatia 4b.
  O que falta responder para receber e fechar a conta está na ADR-096, nas Consequências.
- **O aceite automático.** Se a loja o liga, quem confirma e quando ele não vale: a fatia 4 decide
  (ADR-086, emenda da R-25).
- **O toque errado ao encerrar** (ADR-095). Nenhuma transição sai de \`ENTREGUE\` nem de \`RETIRADO\`,
  e o \`Ajuste\` corrige valor, não forma de pagamento. A primeira rodada do marco 4 decide.
- **Política de quantas tentativas de entrega.**`);
troca('docs/dominio/estabelecimento.md', '**Não existe campo `modalidadesAceitas`.**', `**A terceira modalidade está decidida e sem código: o consumo no local** (ADR-096), com as suas
formas de pagar na mesma matriz e o pedido mínimo sempre em zero. Entra na rodada de antes da fatia 4
do marco 3.

**Não existe campo \`modalidadesAceitas\`.**`);
troca('docs/dominio/estabelecimento.md', 'uma loja que não entrega nem deixa retirar não opera. E\n', 'uma loja que não entrega, não deixa retirar nem\nserve no local não opera. E\n');
troca(PRD, '- Momento do pagamento: online, na entrega ou na retirada\n', '- Momento do pagamento: online, na entrega, na retirada ou na conta da mesa\n');
troca(PRD, '| Online, na entrega ou na retirada |', '| Online, na entrega, na retirada ou na conta da mesa |');
troca('docs/dominio/liquidacao.md', 'Nem venda de balcão sem pedido. O fechamento', 'Nem venda de balcão sem pedido, nem conta de mesa (ADR-096). O fechamento');
troca('docs/dominio/catalogo.md', 'Refrigerante em lata, taxa de serviço', 'Refrigerante em lata');
troca('docs/dominio/liquidacao.md', '  vendas de balcão e pedidos retirados. Escopo maior, e depende deste.', '  vendas de balcão, pedidos retirados e contas de mesa (ADR-096). Escopo maior, e depende deste.');
troca('CLAUDE.md', '1. **Nenhuma entrega ou retirada conclui sem liquidação registrada** — método', '1. **Nenhuma entrega, retirada ou conta de mesa conclui sem liquidação registrada** — método');
troca('README.md', '- **Nenhuma entrega ou retirada conclui sem liquidação registrada.**', '- **Nenhuma entrega, retirada ou conta de mesa conclui sem liquidação registrada.**');

troca('README.md', '| Receber e acompanhar pedidos numa tela |', '| Receber e acompanhar pedidos numa tela, e somar a conta da mesa |');
troca('README.md', '| Registrar como cada pedido foi pago de verdade |', '| Registrar como cada pedido foi pago de verdade, e fechar a conta da mesa |');

// ── o razão ─────────────────────────────────────────────────────────────────────────────────────
const gat = (p) => saida[p].split('## Gatilho escrito')[1].trim().split(/\n\s*\n/).map((x) => x.replace(/\s*\n\s*/g, ' ').trim());
const g95 = gat(A95);
const g96 = gat(A96);
if (g95.length !== 2 || g96.length !== 2) throw new Error('gatilhos: ' + [g95.length, g96.length]);
if (ler(D).split('\n').some((l) => /^\| 1(5[89]|6\d) \| /.test(l))) throw new Error('já há linha 158 ou adiante');
const mundo = '**Sem comando:** a condição é do mundo, e o repositório não tem onde a registrar; relido em ' + data + ', na R-25.';
const L = [
  ['ADR-086, emenda de ' + data, '**Gatilho escrito:** a primeira rodada que desenhar a fatia 4. Aí ela decide se a loja pode ligar o **aceite automático**, em que o pedido novo já entra confirmado.',
    'nenhum documento do domínio decide o aceite automático, e o `order` tem só a classe de aplicação. **Reverifica com:** `find backend/services/order-service/src/main -name "*.java"` — medido em ' + data + ', na R-25: um arquivo, a `*Application`',
    'a decisão na ADR da fatia 4, com as cinco respostas da emenda, ou a recusa escrita'],
  ['ADR-095, seção "Gatilho escrito"', g95[0],
    'nenhum pedido se conclui. **Reverifica com:** `find backend/services/order-service/src/main -name "Liquidacao*.java"` — medido em ' + data + ', na R-25: vazio; com `"*Application.java"`, acha um',
    'como se corrige a forma de pagamento de um pedido já encerrado, e o toque em Pix sem cobrança criada, no `pedido.md`'],
  ['ADR-096, seção "Gatilho escrito"', g96[0],
    'o `settlement` tem só a classe de aplicação, e o `liquidacao.md` §10 põe o caixa da loja depois do marco 6. **Reverifica com:** `find backend/services/settlement-service/src/main -name "*.java"` — medido em ' + data + ', na R-25: um arquivo, a `*Application`',
    'o fechamento de caixa da loja no marco 6, ou a razão escrita para continuar depois'],
  ['ADR-096, seção "Gatilho escrito"', g96[1], 'nada no repositório registra uma loja assim. ' + mundo, 'as respostas do contador, na ADR-096'],
  ['ADR-095, seção "Gatilho escrito"', g95[1],
    'nenhum documento desenha o marco 5. **Reverifica com:** `ls docs/marcos` — medido em ' + data + ', na R-25: do marco 1 ao 3',
    'a ordem entre o despacho e a jornada aberta, escrita na ADR do marco 5'],
].map(([onde, g, mostra, fecha], i) => `| ${158 + i} | ${onde} | *"${g}"* | ${mostra} | ${fecha} |`);
for (const l of L) if ((l.match(/\|/g) || []).length !== 6) throw new Error('pipe dentro de uma célula: ' + l.slice(0, 8));
const l157 = linhaDe(D, '157');
troca(D, l157 + '\n', l157 + '\n' + L.join('\n') + '\n');
const uma = (re, rotulo) => {
  const m = ler(D).match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length}`);
  return ler(D).match(re);
};
troca(D, uma(/\. Este arquivo é/, 'a linha 3')[0], ', e na R-25, sobre `' + commit + '` mais as ADRs 095 e 096 e as emendas de ' + data + ' às ADRs 009, 024, 028 e 086. Este arquivo é');
troca(D, uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a conta')[0], 'A conta, em ' + data + ', na R-25:');
const soma = (re, n, rotulo) => {
  const m = uma(re, rotulo);
  troca(D, m[0], m[0].replace(m[1], String(Number(m[1]) + n)));
  return Number(m[1]);
};
const r = soma(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 3, 'o recorte');
const v = soma(/\| \*\*= linhas da tabela vindas do recorte estreito\*\* \| \*\*(\d+)\*\* \|/, 3, 'as vindas');
const seg = ler(D).split('\n').filter((l) => l.startsWith('| + segundos gatilhos dentro de uma seção'));
if (seg.length !== 1) throw new Error('segundos gatilhos: ' + seg.length);
const ms = seg[0].match(/\) \| \*\*\+(\d+)\*\* \|$/);
if (!ms) throw new Error('segundos gatilhos: o fim da linha mudou');
troca(D, seg[0], seg[0].replace(ms[0], `; e, na R-25, a ADR-096 — linha 161 —, e a ADR-095 — linha 162) | **+${Number(ms[1]) + 2}** |`));
const c = soma(/\| \*\*= linhas da tabela que contam\*\* \| \*\*(\d+)\*\* \|/, 5, 'as que contam');
troca(D, uma(/\*\*A tabela tem 157 linhas numeradas:\*\* as (\d+) que contam/, 'as numeradas')[0], '**A tabela tem 162 linhas numeradas:** as ' + (c + 5) + ' que contam');

for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
console.log(`ok: ${Object.keys(saida).length} arquivos, ${trocas} trocas; recorte ${r} → ${r + 3}; vindas ${v} → ${v + 3}; contam ${c} → ${c + 5}; numeradas 157 → 162`);
