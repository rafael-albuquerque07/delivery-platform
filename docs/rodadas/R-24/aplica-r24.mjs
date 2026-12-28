// R-24 v1 — roda da raiz do repositório, uma vez, ANTES do registro da N-2:
//   node r24/aplica-r24.mjs DD/MM/AAAA <commit-de-partida>
// Cada troca casa uma vez só, e nada é escrito antes de todas casarem.
import fs from 'node:fs';
const [data, commit] = process.argv.slice(2);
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
const grava = () => {
  for (const [p, t] of Object.entries(saida)) {
    fs.writeFileSync(p, t);
  }
};

// ── os documentos ───────────────────────────────────────────────────────────────────────────────
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida');
const AD = 'docs/architecture/decisions/';
const acha = (n) => {
  const f = fs.readdirSync(AD).filter((x) => x.startsWith(`ADR-${n}-`));
  if (f.length !== 1) throw new Error(`ADR-${n}: ${f.length} arquivos`);
  return AD + f[0];
};
const fim = (p, texto) => { saida[p] = ler(p).replace(/\n*$/, '\n') + '\n' + texto; trocas += 1; };
const linhaDe = (p, c) => {
  const l = ler(p).split('\n').filter((x) => x.startsWith(`| ${c} | `));
  if (l.length !== 1) throw new Error(`${p}, ${c}: ${l.length}`);
  return l[0];
};
const IDX = AD + 'README.md';
const emenda = (n, titulo, corpo) => {
  const p = acha(n);
  const s = ler(p).split('\n').filter((x) => /^(- )?\*\*Status:\*\* /.test(x));
  if (s.length !== 1) throw new Error('Status da ' + n + ': ' + s.length);
  troca(p, s[0] + '\n', s[0] + ' · **emendada em ' + data + '**: ' + titulo + ' (R-24)\n');
  fim(p, '## Emenda de ' + data + ', R-24 — ' + titulo + '\n\n' + corpo);
  troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${titulo} — R-24) |`));
};

emenda('094', 'o critério se divide entre os marcos 2 e 3', `**Decisão do Rafael, de 28/12/2026.** O critério do meio a meio, no PRD, pedia duas coisas de marcos diferentes: configurar, que é
do cardápio, e montar a pizza numa tela, que é a de lançar o pedido (ADR-086, fatia 6). O marco 2 não fecharia antes do 3, e o
Rafael decidiu em 13/12/2026 que o 3 espera o 1 e o 2 fecharem — decisão que não estava em \`docs/\`, e fica escrita aqui.

- **3.1i, no marco 2:** o lojista liga na seção, escolhe a regra de preço, tira um sabor da mistura e vê quais combinam;
- **3.1j, a partir do marco 3:** montar a pizza de dois sabores num item só, com a regra à vista de quem compra.

**Nenhuma das oito decisões muda.**
`);

// o PRD: um critério vira dois
troca('docs/PRD.md', '- Pizza meio a meio: dois sabores que já estão no cardápio, num item só, com a regra de preço que a loja usa — a média dos dois, por padrão, ou o preço do mais caro —, e a regra aparece para quem compra (ADR-094)\n', `- Pizza meio a meio, do lado da loja: ligar na seção, escolher a regra de preço — a média dos dois sabores, por padrão, ou o preço do mais caro —, tirar um sabor da mistura e ver quais combinam (ADR-094)
- Montar a pizza de dois sabores que já estão no cardápio, num item só, com a regra de preço da loja aparecendo para quem compra (ADR-094) — *Entra a partir do marco 3* (decisão de 28/12/2026: a tela de montar é a de lançar o pedido)
`);

// o marco 2
const M2 = 'docs/marcos/marco-2.md';
const l = linhaDe(M2, '3.1i');
const p = l.split(' | ');
if (p.length !== 6 || p[3] !== '`MeioAMeioDaSecao`, só a configuração' || !p[4].startsWith('em parte: ')) throw new Error('a 3.1i mudou');
const nova = ['| 3.1i', 'Pizza meio a meio, do lado da loja: ligar na seção, escolher a regra de preço, tirar um sabor da mistura e ver quais combinam (ADR-093, ADR-094)',
  '`PUT …/categorias/{categoriaId}/meio-a-meio`, `PUT …/produtos/{produtoId}/meio-a-meio` e `GET …/categorias/{categoriaId}/meio-a-meio`',
  '`MeioAMeioDaSecao`',
  '`MeioAMeioIT` — "1 · ligada sem dizer a regra, a seção vende pela média: 55 com 85 dá 70, e o segundo sabor vem na linha", "2 · a loja troca para o mais caro, e a mesma pizza custa 85", "3 · desligada, ou com o sabor tirado da mistura, é 409 com os nomes; devolvido, vende de novo" e "8 · a leitura diz quais combinam: as duas juntas; tirada da mistura ou fora do ar, a pizza sai da conta"; `MeioAMeioDaSecao.test.tsx` — "2 · liga o meio a meio: a média já vem escolhida, e o título passa a dizer que está ligado", "3 · escolher a mais cara mostra o aviso dos Procons antes de salvar, e não impede", "5 · tira um sabor da mistura no toque: ele vira "só inteira", e a conta de quais combinam é refeita" e "6 · mostra os que não combinam, com o tamanho de cada conjunto — como o servidor os separou"',
  p[5]].join(' | ');
troca(M2, l, nova + '\n| 3.1j | Montar a pizza de dois sabores, num item só, com a regra de preço à vista de quem compra | *Entra a partir do marco 3* (decisão de 28/12/2026) — fora da conta | | | |');
troca(M2, '10 com teste, 1 deles em parte;', '10 com teste;');
troca(M2, ' a 3.1i só tem a tela da configuração;', '');

// o marco 3
const M3 = 'docs/marcos/marco-3.md';
troca(M3, 'H4.5, e o critério da H1.3 que entra no marco 3.', 'H4.5, e os critérios da H1.3 e da H3.1 que entram no marco 3.');
troca(M3, '**Estado:** 14 critérios; 1 anotado; 13 contam;', '**Estado:** 15 critérios; 1 anotado; 14 contam;');
troca(M3, 'a fatia 2 em 2,', 'a fatia 2 em 3,');
const b = linhaDe(M3, '1.3b');
troca(M3, b, b + '\n| 3.1j | Montar a pizza de dois sabores que já estão no cardápio, num item só, com a regra de preço da loja aparecendo para quem compra (ADR-094) | 2 | — | — | peça (fatia 2, com o segundo sabor da E-13): `MeioAMeioIT`, casos 1 e 2 — o preço dos dois sabores num item, pela média e pela mais cara | — |');

// o cabeçalho do razão
troca('docs/dividas.md', '. Este arquivo é', ', e na R-24, sobre `' + commit + '` mais a emenda de ' + data + ' à ADR-094. Este arquivo é');

grava();
console.log(`ok: ${Object.keys(saida).length} arquivos, ${trocas} trocas; nenhuma linha no razão`);
