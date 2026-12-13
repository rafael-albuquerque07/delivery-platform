// R-21 v5 — roda da raiz do repositório: node r21/razao-r21.mjs DD/MM/AAAA <commit-de-partida>
// Escreve as linhas 141 e 142 do razão e acompanha o cabeçalho. Cada troca tem de casar uma vez só,
// ou nada é escrito.
import fs from 'node:fs';
const [data, commit] = process.argv.slice(2);
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida, de `git rev-parse --short HEAD`');
const P = 'docs/propostas/o-lancamento-os-vales-o-numero-e-a-exportacao.md';
const D = 'docs/dividas.md';
const prop = fs.readFileSync(P, 'utf8');
const sec = prop.split('## Gatilho escrito')[1];
if (sec === undefined) throw new Error('a proposta não tem a seção de gatilhos');
const gat = sec.trim().split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim());
if (gat.length !== 2) throw new Error('gatilhos: ' + gat.length);
const q = (g) => '*"' + g.replace(/\*"([^"]*)"\*/g, '"$1"') + '"*';
const fonte = '`docs/propostas/o-lancamento-os-vales-o-numero-e-a-exportacao.md`, seção "Gatilho escrito"';
const mostra = 'o `order` tem só a classe de aplicação, e nenhuma das três questões tem decisão. **Reverifica com:** `find backend/services/order-service/src/main -name "*.java"` — medido em ' + data + ', na R-21: um arquivo';
const fecha = 'as três decisões na ADR da fatia 4 — o lançamento idempotente, os vales e o cartão, e o dia do número —, ou a recusa escrita de cada uma';
const mostra2 = 'o formato do extrato exportável e o fechamento de caixa da loja estão entre o que o `liquidacao.md` deliberadamente não decide, e nenhum documento fala em entregar o fechamento ao contador. **Reverifica com:** `grep -c "Formato do extrato exportável" docs/dominio/liquidacao.md` — medido em ' + data + ', na R-21: `1`; e `grep -rn -i "contador" docs/dominio docs/PRD.md` só acha o contador de tentativas do `conversa.md`';
const fecha2 = 'a exportação ao contador decidida na rodada do formato do extrato ou do fechamento da loja, ou recusada por escrito';
const linhas = [`| 141 | ${fonte} | ${q(gat[0])} | ${mostra} | ${fecha} |`, `| 142 | ${fonte} | ${q(gat[1])} | ${mostra2} | ${fecha2} |`];
for (const l of linhas) if ((l.match(/\|/g) || []).length !== 6) throw new Error('pipe dentro de uma célula: ' + l.slice(0, 8));

let d = fs.readFileSync(D, 'utf8');
if (d.includes('\r\n')) throw new Error('CRLF no razão');
const uma = (re, rotulo) => {
  const m = d.match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length} ocorrência(s)`);
  return d.match(re);
};
// a linha 140 tem de existir, e a 141 e a 142 não
const anterior = d.split('\n').filter((l) => l.startsWith('| 140 | '));
if (anterior.length !== 1) throw new Error('linha 140: ' + anterior.length + ' — a R-20 foi aplicada?');
if (d.split('\n').some((l) => l.startsWith('| 141 | ') || l.startsWith('| 142 | '))) throw new Error('a linha 141 ou a 142 já existe');
d = d.replace(anterior[0] + '\n', anterior[0] + '\n' + linhas.join('\n') + '\n');

// o cabeçalho
const m3 = uma(/\. Este arquivo é/, 'fim da frase da linha 3');
d = d.replace(m3[0], ', e na R-21, sobre `' + commit + '` mais a proposta do lançamento, dos vales, do número e da exportação. Este arquivo é');
const mc = uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a frase da conta');
d = d.replace(mc[0], 'A conta, em ' + data + ', na R-21:');
const mais1 = (re, rotulo) => {
  const m = uma(re, rotulo);
  d = d.replace(m[0], m[0].replace(m[1], String(Number(m[1]) + 1)));
  return Number(m[1]);
};
const r = mais1(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 'o recorte');
const v = mais1(/\| \*\*= linhas da tabela vindas do recorte estreito\*\* \| \*\*(\d+)\*\* \|/, 'as vindas');
// o segundo gatilho da seção: a célula dos segundos ganha a linha 142 e sobe 1
const seg = d.split('\n').filter((l) => l.startsWith('| + segundos gatilhos dentro de uma seção'));
if (seg.length !== 1) throw new Error('a linha dos segundos gatilhos: ' + seg.length);
const ms = seg[0].match(/\) \| \*\*\+(\d+)\*\* \|$/);
if (!ms) throw new Error('a célula dos segundos gatilhos não termina como esperado');
const s0 = Number(ms[1]);
d = d.replace(seg[0], seg[0].slice(0, -ms[0].length) + '; e, na R-21, a proposta do lançamento, dos vales, do número e da exportação — linha 142) | **+' + (s0 + 1) + '** |');
const cm = uma(/\| \*\*= linhas da tabela que contam\*\* \| \*\*(\d+)\*\* \|/, 'as que contam');
const c = Number(cm[1]);
d = d.replace(cm[0], cm[0].replace(cm[1], String(c + 2)));
const mn = uma(/\*\*A tabela tem (\d+) linhas numeradas:\*\* as (\d+) que contam/, 'a frase das numeradas');
if (Number(mn[1]) !== 140) throw new Error('numeradas antes: ' + mn[1] + ', e não 140');
if (Number(mn[2]) !== c) throw new Error('a frase das numeradas diz ' + mn[2] + ' que contam, e a conta diz ' + c);
d = d.replace(mn[0], '**A tabela tem 142 linhas numeradas:** as ' + (c + 2) + ' que contam');
fs.writeFileSync(D, d);
console.log(`ok: linhas 141 e 142; recorte ${r} → ${r + 1}; vindas ${v} → ${v + 1}; segundos +${s0} → +${s0 + 1}; contam ${c} → ${c + 2}; numeradas 140 → 142`);
