// R-28 v1 — roda da raiz do repositório, uma vez:
//   node r28/aplica-r28.mjs DD/MM/AAAA <commit-de-partida>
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
  const de = `r28/${nome}`;
  const p = AD + nome;
  if (fs.existsSync(p)) throw new Error('já existe: ' + p);
  const t = fs.readFileSync(de, 'utf8').replaceAll('{{DATA}}', data);
  if (t.includes('\r\n')) throw new Error('CRLF em ' + de);
  saida[p] = t;
  trocas += 1;
  return p;
};
const emenda = (n, titulo, corpo) => {
  const p = acha(n);
  const linhas = ler(p).split('\n');
  const i = linhas.findIndex((x) => /^(- )?\*\*Status:\*\* /.test(x));
  if (i < 0) throw new Error('Status da ' + n);
  let f = i;
  while (linhas[f + 1] !== '' && !/^(- )?\*\*/.test(linhas[f + 1])) f += 1;
  linhas[f] += ' · **emendada em ' + data + '**: ' + titulo + ' (R-28)';
  saida[p] = linhas.join('\n').replace(/\n*$/, '\n') + '\n## Emenda de ' + data + ', R-28 — ' + titulo + '\n\n' + corpo;
  trocas += 2;
  troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${titulo} — R-28) |`));
};

// ── a ADR, e a emenda da 085 ────────────────────────────────────────────────────────────────────
const antes = fs.readdirSync(AD).filter((f) => /^ADR-\d{3}-.*\.md$/.test(f)).length;
if (antes !== 96) throw new Error('arquivos de ADR antes: ' + antes + ', e não 96: a R-27 vem antes desta');
const A98 = nova('ADR-098-uma-regra-e-varias-portas.md');
const l97 = linhaDe(IDX, '097');
troca(IDX, l97, l97 + '\n| 098 | Uma regra por trás, e várias portas na frente: MCP, API, webhook e integração própria | ✅ aceita · **emenda a 085** |');
troca(IDX, '**Noventa e quatro escritas, duas sem objeto', '**Noventa e cinco escritas, duas sem objeto');
emenda('085', 'as portas para quem é de fora ganham regra, e um segundo momento', `O último gatilho desta ADR espera *"o primeiro comerciante que pedir para integrar outro sistema"*. **Ele continua valendo, e ganha
companhia:** pela ADR-098, o fim do marco 6 também abre a pergunta, mesmo sem ninguém pedir.

A ADR que esse gatilho pede, sobre o produto virar plataforma, começa das cinco regras da ADR-098: uma regra só, conexão por loja e com
permissão, leitura primeiro, nenhum dado de cliente, e a data de reavaliar.
`);

// ── o PRD e a proposta dos agentes ──────────────────────────────────────────────────────────────
troca(PRD, '- **Continuidade.** Falha do canal externo não impede operar pelo painel e pelo balcão.\n', '- **Continuidade.** Falha do canal externo não impede operar pelo painel e pelo balcão.\n- **Uma regra, várias portas.** O painel, a conversa e qualquer porta para outro sistema — MCP, API, webhook ou integração própria — chamam a mesma regra de negócio. Quem é de fora e age pela loja entra com a permissão que ela deu (ADR-098).\n');
troca('docs/propostas/os-agentes-de-terceiros-e-o-canal.md', '**espera.** O gatilho já existe: razão, linha 128.', '**espera.** Os gatilhos já existem: razão, linhas 128 e 165, e as regras estão na ADR-098.');

const LV = 'docs/propostas/o-lancamento-os-vales-o-numero-e-a-exportacao.md';
troca(LV, 'não há do outro lado quem a chame.', 'não há do outro lado quem a chame.\n*Reaberta pela ADR-098: a pergunta volta no fim do marco 6, e até lá a exportação é o caminho.*');
troca(LV, 'sobre o comerciante da persona*.', 'sobre o comerciante da persona*. A ADR-098 a reabre no fim do marco 6.');
troca('docs/propostas/os-agentes-de-terceiros-e-o-canal.md', 'abre a ADR que decide se o produto vira plataforma | ADR-085; razão, linha 128 |', 'abre a ADR que decide se o produto vira plataforma; e o fim do marco 6 abre a da primeira porta | ADR-085 e ADR-098; razão, linhas 128 e 165 |');

// ── o razão ─────────────────────────────────────────────────────────────────────────────────────
const g = saida[A98].split('## Gatilho escrito')[1].trim().split(/\n\s*\n/).map((x) => x.replace(/\s*\n\s*/g, ' ').trim());
if (g.length !== 1) throw new Error('gatilhos: ' + g.length);
if (ler(D).split('\n').some((l) => /^\| 1(6[5-9]|7\d) \| /.test(l))) throw new Error('já há linha 165 ou adiante');
const l165 = `| 165 | ADR-098, seção "Gatilho escrito" | *"${g[0]}"* | o \`settlement\` tem só a classe de aplicação, e não há porta para terceiros. **Reverifica com:** \`find backend/services/settlement-service/src/main -name "*.java"\` — medido em ${data}, na R-28: um arquivo, a \`*Application\` | uma ADR que escolha a primeira porta, ou nenhuma, e a credencial dela |`;
if ((l165.match(/\|/g) || []).length !== 6) throw new Error('pipe dentro de uma célula');
const l164 = linhaDe(D, '164');
troca(D, l164 + '\n', l164 + '\n' + l165 + '\n');
const uma = (re, rotulo) => {
  const m = ler(D).match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length}`);
  return ler(D).match(re);
};
troca(D, uma(/\. Este arquivo é/, 'a linha 3')[0], ', e na R-28, sobre `' + commit + '` mais a ADR-098 e a emenda de ' + data + ' à ADR-085. Este arquivo é');
troca(D, uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a conta')[0], 'A conta, em ' + data + ', na R-28:');
const soma = (re, n, rotulo) => {
  const m = uma(re, rotulo);
  troca(D, m[0], m[0].replace(m[1], String(Number(m[1]) + n)));
  return Number(m[1]);
};
const r = soma(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 1, 'o recorte');
const v = soma(/\| \*\*= linhas da tabela vindas do recorte estreito\*\* \| \*\*(\d+)\*\* \|/, 1, 'as vindas');
const c = soma(/\| \*\*= linhas da tabela que contam\*\* \| \*\*(\d+)\*\* \|/, 1, 'as que contam');
troca(D, uma(/\*\*A tabela tem 164 linhas numeradas:\*\* as (\d+) que contam/, 'as numeradas')[0], '**A tabela tem 165 linhas numeradas:** as ' + (c + 1) + ' que contam');

for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
console.log(`ok: ${Object.keys(saida).length} arquivos, ${trocas} trocas; recorte ${r} → ${r + 1}; vindas ${v} → ${v + 1}; contam ${c} → ${c + 1}; numeradas 164 → 165`);
