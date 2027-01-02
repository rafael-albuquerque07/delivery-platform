// R-27 v1 — roda da raiz do repositório, uma vez:
//   node r27/aplica-r27.mjs DD/MM/AAAA <commit-de-partida>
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
  const de = `r27/${nome}`;
  const p = AD + nome;
  if (fs.existsSync(p)) throw new Error('já existe: ' + p);
  const t = fs.readFileSync(de, 'utf8').replaceAll('{{DATA}}', data);
  if (t.includes('\r\n')) throw new Error('CRLF em ' + de);
  saida[p] = t;
  trocas += 1;
  return p;
};

// ── a ADR ───────────────────────────────────────────────────────────────────────────────────────
const antes = fs.readdirSync(AD).filter((f) => /^ADR-\d{3}-.*\.md$/.test(f)).length;
if (antes !== 95) throw new Error('arquivos de ADR antes: ' + antes + ', e não 95 (93 escritas e duas sem objeto)');
const A97 = nova('ADR-097-as-vendas-respondem-perguntas.md');
const l96 = linhaDe(IDX, '096');
troca(IDX, l96, l96 + '\n| 097 | As vendas respondem perguntas, e cada serviço conta o que é dele | ✅ aceita |');
troca(IDX, '**Noventa e três escritas, duas sem objeto', '**Noventa e quatro escritas, duas sem objeto');

// ── o PRD ───────────────────────────────────────────────────────────────────────────────────────
troca(PRD, '### E8 — Canal WhatsApp\n', `**H7.4** Como comerciante, quero ver o que as minhas vendas dizem, para decidir o que comprar, que preço cobrar e quando abrir.
- Quanto vendi no dia, na semana e no mês, comparado com o período anterior (ADR-097)
  - *Verificável:* QUANDO quem tem a permissão de ver vendas abre a tela, O SISTEMA DEVE somar os pedidos concluídos das três modalidades, pelo \`totalEfetivo\` sem a gorjeta, com a taxa de entrega à parte, no dia operacional em que o pedido nasceu; DEVE dizer à parte quanto falta receber, com o Pix que espera confirmação separado do não recebido; DEVE comparar o dia com o mesmo dia da semana anterior até a mesma hora, e a semana e o mês com os anteriores até o mesmo ponto; e, se não houver período anterior, DEVE dizê-lo em vez de mostrar zero.
- O que mais sai e o que quase não sai
  - *Verificável:* QUANDO o lojista abre essa pergunta, O SISTEMA DEVE listar os produtos por quantidade e por valor, com os do cardápio que não venderam nenhum; e a pizza de dois sabores DEVE contar meia para cada sabor.
- Em que dia da semana e em que hora a loja vende mais, no fuso da loja
  - *Verificável:* PARA um pedido que nasceu às 01:30 de domingo, O SISTEMA DEVE contá-lo no sábado, à 01h, mesmo que ele tenha sido encerrado noutro dia.
- O que se deixou de vender: os cancelados, por motivo e valor, e o que acabou, em quantas vezes, e a hora em que acabou e voltou
  - *Verificável:* QUANDO um produto ou uma opção acaba e volta, O SISTEMA DEVE guardar as duas horas; e NÃO DEVE mostrar um valor de venda perdida, porque ninguém o sabe.
- Quantos clientes costumavam pedir e pararam
  - *Verificável:* O SISTEMA DEVE mostrar o número, e NÃO DEVE mostrar nome nem telefone. *Só se constrói depois da resposta do advogado* (\`docs/operacao/revisao-juridica.md\`, 3.2).
- Quem não tem a permissão de ver vendas não vê a tela, e a rota responde 403

A tela não substitui o fechamento: ela diz quanto se vendeu, e ele, quanto entrou pelas entregas (H7.3).

### E8 — Canal WhatsApp
`);
troca(PRD, '| Fechar o dia com extrato por entregador | H7.1, H7.2, H7.3 |', '| Fechar o dia com extrato por entregador, e saber o que as vendas dizem | H7.1, H7.2, H7.3, H7.4 |');
troca('README.md', '| **Fechar o dia com extrato por entregador** |', '| **Fechar o dia com extrato por entregador, e saber o que as vendas dizem** |');

// ── a ADR-025 ganha o quinto lugar, e a fatia 4, o que grava ────────────────────────────────────
const A25 = acha('025');
const t25 = 'a tela Vendas é o quinto lugar que usa o dia operacional';
troca(A25, 'o fuso só troca com a loja\nfechada (ADR-092)\n', 'o fuso só troca com a loja\nfechada (ADR-092) · **emendada em ' + data + '**: ' + t25 + ' (R-27)\n');
saida[A25] = saida[A25].replace(/\n*$/, '\n') + '\n## Emenda de ' + data + ', R-27 — ' + t25 + `

O Contexto diz *"Quatro lugares, e só quatro"*. **São cinco desde a ADR-097**, decisão do Rafael: a tela Vendas pergunta em que dia o
pedido nasceu. O \`order\` grava o dia no pedido desde a fatia 4 do marco 3, e não o recalcula: o valor vem do \`merchant\`, que continua a ser
quem o calcula (ADR-046 §6).
`;
trocas += 1;
troca(IDX, linhaDe(IDX, '025'), linhaDe(IDX, '025').replace(/ \|$/, ` · **emendada** (${data}: ${t25} — R-27) |`));
troca('docs/dominio/pedido.md', '- **O toque errado ao encerrar** (ADR-095).', `- **O dia operacional e a hora da loja em que o pedido nasceu** (ADR-097, Decisão 1). A árvore acima
  não os tem. A fatia 4 os escreve aqui, com o dia vindo do \`merchant\`, para a tela Vendas do marco 6.
- **O toque errado ao encerrar** (ADR-095).`);

// ── o domínio e a revisão jurídica ──────────────────────────────────────────────────────────────
troca('docs/dominio/estabelecimento.md', '> **`GERENCIAR_JORNADA` é acréscimo ao PRD**, e está marcado como tal.', '> **`VER_VENDAS` abre a tela Vendas**, da H7.4, no marco 6 (ADR-097). Nenhuma rota a exige hoje, e o menu do painel não a liga\n> a tela nenhuma.\n\n> **`GERENCIAR_JORNADA` é acréscimo ao PRD**, e está marcado como tal.');
troca('docs/dominio/catalogo.md', '### A reativação automática, e por que ela não é um cron\n', `**O estado é o de agora, e a história dele não se guarda.** A partir do marco 6, cada mudança fica registrada, com a hora e sem dizer quem
marcou, para a tela Vendas mostrar quantas vezes um item acabou, e a hora em que acabou e voltou (ADR-097, Decisão 6).

### A reativação automática, e por que ela não é um cron
`);
troca('docs/operacao/revisao-juridica.md', 'configura decisão automatizada com efeito ao titular, exigindo direito de revisão\nexplícito?\n', 'configura decisão automatizada com efeito ao titular, exigindo direito de revisão\nexplícito? E medir a frequência de cada cliente para dizer ao comerciante **quantos pararam de\npedir**, e mostrar-lhe **a lista**, com nome e telefone, para ele os chamar de volta: cabem no histórico do\ncliente, pedem hipótese própria, ou pedem consentimento (ADR-097)?\n');
troca('docs/operacao/revisao-juridica.md', 'desliga-se o recurso e o resto do produto não é\nafetado.\n', 'desliga-se o recurso e o resto do produto não é\nafetado. **Os clientes que pararam de pedir** não se constroem antes da resposta: nem o número, nem a lista.\n');
troca('docs/operacao/legitimo-interesse.md', '   finalidade, ou é longa demais para a hipótese B?\n', '   finalidade, ou é longa demais para a hipótese B?\n6. **Contar os clientes que pararam de pedir**, ou listá-los com nome e telefone para o comerciante os chamar\n   de volta (ADR-097, Decisão 4): cabe na hipótese B, pede um teste próprio, ou pede consentimento?\n');

// ── o razão ─────────────────────────────────────────────────────────────────────────────────────
const g97 = saida[A97].split('## Gatilho escrito')[1].trim().split(/\n\s*\n/).map((x) => x.replace(/\s*\n\s*/g, ' ').trim());
if (g97.length !== 2) throw new Error('gatilhos: ' + g97.length);
if (ler(D).split('\n').some((l) => /^\| 1(6[3-9]|7\d) \| /.test(l))) throw new Error('já há linha 163 ou adiante');
const mundo = '**Sem comando:** a condição é do mundo, e o repositório não tem onde a registrar; relido em ' + data + ', na R-27.';
const L = [
  ['ADR-097, seção "Gatilho escrito"', g97[0], 'nenhuma loja de verdade usa o sistema, e o `Disponibilidade` guarda só o estado atual. ' + mundo, 'a história da disponibilidade no `catalog`, do produto e da opção'],
  ['ADR-097, seção "Gatilho escrito"', g97[1], 'nenhuma loja vende pelo sistema. ' + mundo, 'a decisão de prever ou não, com a medida contra uma regra simples'],
].map(([onde, g, mostra, fecha], i) => `| ${163 + i} | ${onde} | *"${g}"* | ${mostra} | ${fecha} |`);
for (const l of L) if ((l.match(/\|/g) || []).length !== 6) throw new Error('pipe dentro de uma célula: ' + l.slice(0, 8));
const l162 = linhaDe(D, '162');
troca(D, l162 + '\n', l162 + '\n' + L.join('\n') + '\n');
const uma = (re, rotulo) => {
  const m = ler(D).match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length}`);
  return ler(D).match(re);
};
troca(D, uma(/\. Este arquivo é/, 'a linha 3')[0], ', e na R-27, sobre `' + commit + '` mais a ADR-097. Este arquivo é');
troca(D, uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a conta')[0], 'A conta, em ' + data + ', na R-27:');
const soma = (re, n, rotulo) => {
  const m = uma(re, rotulo);
  troca(D, m[0], m[0].replace(m[1], String(Number(m[1]) + n)));
  return Number(m[1]);
};
const r = soma(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 1, 'o recorte');
const v = soma(/\| \*\*= linhas da tabela vindas do recorte estreito\*\* \| \*\*(\d+)\*\* \|/, 1, 'as vindas');
const seg = ler(D).split('\n').filter((l) => l.startsWith('| + segundos gatilhos dentro de uma seção'));
if (seg.length !== 1) throw new Error('segundos gatilhos: ' + seg.length);
const ms = seg[0].match(/\) \| \*\*\+(\d+)\*\* \|$/);
if (!ms) throw new Error('segundos gatilhos: o fim da linha mudou');
troca(D, seg[0], seg[0].replace(ms[0], `; e, na R-27, a ADR-097 — linha 164) | **+${Number(ms[1]) + 1}** |`));
const c = soma(/\| \*\*= linhas da tabela que contam\*\* \| \*\*(\d+)\*\* \|/, 2, 'as que contam');
troca(D, uma(/\*\*A tabela tem 162 linhas numeradas:\*\* as (\d+) que contam/, 'as numeradas')[0], '**A tabela tem 164 linhas numeradas:** as ' + (c + 2) + ' que contam');

for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
console.log(`ok: ${Object.keys(saida).length} arquivos, ${trocas} trocas; recorte ${r} → ${r + 1}; vindas ${v} → ${v + 1}; contam ${c} → ${c + 2}; numeradas 162 → 164`);
