// R-20 v7 — roda da raiz do repositório: node r20/razao-r20.mjs DD/MM/AAAA <commit-de-partida>
// Escreve a linha 140 do razão e acompanha o cabeçalho. Cada troca tem de casar uma vez só,
// ou nada é escrito.
import fs from 'node:fs';
const [data, commit] = process.argv.slice(2);
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida, de `git rev-parse --short HEAD`');
const P = 'docs/propostas/o-harness-do-assistente.md';
const D = 'docs/dividas.md';
const prop = fs.readFileSync(P, 'utf8');
const sec = prop.split('## Gatilho escrito')[1];
if (sec === undefined) throw new Error('a proposta não tem a seção de gatilhos');
const gat = sec.trim().split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim());
if (gat.length !== 1) throw new Error('gatilhos: ' + gat.length);
const q = (g) => '*"' + g.replace(/\*"([^"]*)"\*/g, '"$1"') + '"*';
const fonte = '`docs/propostas/o-harness-do-assistente.md`, seção "Gatilho escrito"';
const mostra = 'nenhum documento decide as quatro lacunas da §3 da proposta. **Reverifica com:** `grep -rl -e "prompt" -e "Prompt" -e "injeção" -e "Injeção" -e "versão do modelo" docs/dominio docs/PRD.md docs/architecture/decisions docs/operacao` — medido em ' + data + ', na R-20: vazio; e `grep -il "^# .*assist" docs/architecture/decisions/*.md`, vazio, com `"^# .*canal"` achando';
const fecha = 'as quatro lacunas viram decisão numa ADR, antes do primeiro turno interpretado por modelo';
const linha = `| 140 | ${fonte} | ${q(gat[0])} | ${mostra} | ${fecha} |`;
if ((linha.match(/\|/g) || []).length !== 6) throw new Error('pipe dentro de uma célula');

let d = fs.readFileSync(D, 'utf8');
if (d.includes('\r\n')) throw new Error('CRLF no razão');
const uma = (re, rotulo) => {
  const m = d.match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length} ocorrência(s)`);
  return d.match(re);
};
// a linha 139 tem de existir, e a 140 não
const anterior = d.split('\n').filter((l) => l.startsWith('| 139 | '));
if (anterior.length !== 1) throw new Error('linha 139: ' + anterior.length + ' — a R-19 foi aplicada?');
if (d.split('\n').some((l) => l.startsWith('| 140 | '))) throw new Error('a linha 140 já existe');
d = d.replace(anterior[0] + '\n', anterior[0] + '\n' + linha + '\n');

// o cabeçalho
const m3 = uma(/\. Este arquivo é/, 'fim da frase da linha 3');
d = d.replace(m3[0], ', e na R-20, sobre `' + commit + '` mais a proposta do harness do assistente. Este arquivo é');
const mc = uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a frase da conta');
d = d.replace(mc[0], 'A conta, em ' + data + ', na R-20:');
const mais1 = (re, rotulo) => {
  const m = uma(re, rotulo);
  d = d.replace(m[0], m[0].replace(m[1], String(Number(m[1]) + 1)));
  return Number(m[1]);
};
const r = mais1(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 'o recorte');
const v = mais1(/\| \*\*= linhas da tabela vindas do recorte estreito\*\* \| \*\*(\d+)\*\* \|/, 'as vindas');
const c = mais1(/\| \*\*= linhas da tabela que contam\*\* \| \*\*(\d+)\*\* \|/, 'as que contam');
const mn = uma(/\*\*A tabela tem (\d+) linhas numeradas:\*\* as (\d+) que contam/, 'a frase das numeradas');
if (Number(mn[1]) !== 139) throw new Error('numeradas antes: ' + mn[1] + ', e não 139');
if (Number(mn[2]) !== c) throw new Error('a frase das numeradas diz ' + mn[2] + ' que contam, e a conta diz ' + c);
d = d.replace(mn[0], '**A tabela tem 140 linhas numeradas:** as ' + (c + 1) + ' que contam');
fs.writeFileSync(D, d);
console.log(`ok: linha 140; recorte ${r} → ${r + 1}; vindas ${v} → ${v + 1}; contam ${c} → ${c + 1}; numeradas 139 → 140`);
