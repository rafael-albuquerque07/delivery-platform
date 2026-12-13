// T-1 — roda da raiz do repositório, depois do commit de código:
//   node t1/aplica-t1-docs.js DD/MM/AAAA <commit-de-partida>
// A ADR-089, as emendas das ADRs 060 e 064, o índice e o cabeçalho do razão.
// Cada troca casa uma vez só, ou nada é escrito.
const fs = require('fs');
const [data, commit] = process.argv.slice(2);
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida');
const dir = 'docs/architecture/decisions';
const achar = (pref) => {
  const l = fs.readdirSync(dir).filter((f) => f.startsWith(pref));
  if (l.length !== 1) throw new Error(pref + ': ' + l.length);
  return dir + '/' + l[0];
};
const NOVA = dir + '/ADR-089-o-400-da-forma-e-um-problemdetail.md';
if (fs.existsSync(NOVA) || fs.readdirSync(dir).some((f) => f.startsWith('ADR-089-'))) throw new Error('a ADR-089 já existe');
const adr089 = fs.readFileSync('t1/ADR-089-o-400-da-forma-e-um-problemdetail.md', 'utf8').replace('<<DATA>>', data);
if (adr089.includes('<<')) throw new Error('marcador sobrando na ADR-089');

const emenda060 =
  '\n## Emenda de ' + data + ', T-1 — o 400 da forma sai do tratador do serviço\n\n' +
  'As Consequências acima dizem que o 400 da forma *"sai do mecanismo padrão do Spring"*. Desde a T-1 ele\n' +
  'sai do `TratadorDeErros` do `merchant`, como as outras recusas: um `ProblemDetail` com o\n' +
  '`detail` *"confira os campos e tente de novo"* e os campos recusados na propriedade\n' +
  '`campos`, sem o valor recebido (ADR-089). O `/signup`, que as Consequências citam, faz igual. O corpo fica\n' +
  'como está.\n';
const emenda064 =
  '\n## Emenda de ' + data + ', T-1 — o 400 da forma passa a ter `detail`\n\n' +
  'A Decisão acima diz que *"O 400 sai sem `detail`, pelo tratamento padrão do Boot — nenhum serviço\n' +
  'deste repositório trata `MethodArgumentNotValidException`"*. Desde a T-1, os três serviços tratam\n' +
  '(ADR-089): o 400 da forma sai em `ProblemDetail`, com o `detail` *"confira os campos e\n' +
  'tente de novo"* e os campos recusados na propriedade `campos`. A tela mostra esse `detail`, e não\n' +
  'mais a mensagem dela para o 400 (ADR-055). O corpo fica como está.\n';

const a060 = achar('ADR-060-');
const a064 = achar('ADR-064-');
const trocas = {
  [a060]: [
    ['- **Status:** aceita\n', '- **Status:** aceita · **emendada em ' + data + '**: o 400 da forma sai do tratador do serviço (T-1, ADR-089)\n'],
  ],
  [a064]: [
    ['- **Status:** aceita\n', '- **Status:** aceita · **emendada em ' + data + '**: o 400 da forma passa a ter `detail` (T-1, ADR-089)\n'],
  ],
  [dir + '/README.md']: [
    ['| 060 | A primeira rota de escrita, e o que o agregado exige para a loja nascer | ✅ aceita |',
     '| 060 | A primeira rota de escrita, e o que o agregado exige para a loja nascer | ✅ aceita · **emendada** (' + data + ': o 400 da forma sai do tratador — ADR-089) |'],
    ['| 064 | A categoria ganha persistência, e só criar e listar | ✅ aceita |',
     '| 064 | A categoria ganha persistência, e só criar e listar | ✅ aceita · **emendada** (' + data + ': o 400 da forma passa a ter `detail` — ADR-089) |'],
    ['| 088 | A cotação do catálogo: a loja na URL, o vínculo basta, e o 409 traz tudo o que caiu | ✅ aceita |\n',
     '| 088 | A cotação do catálogo: a loja na URL, o vínculo basta, e o 409 traz tudo o que caiu | ✅ aceita |\n' +
     '| 089 | O 400 da forma é um `ProblemDetail`: frase para gente, e os campos à parte | ✅ aceita |\n'],
  ],
};
const saida = {};
for (const [f, lista] of Object.entries(trocas)) {
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('\r\n')) throw new Error(f + ': CRLF');
  for (const [a, b] of lista) {
    const k = s.split(a).length - 1;
    if (k !== 1) throw new Error(`${f}: "${a.slice(0, 60)}" ocorre ${k} vez(es)`);
    s = s.replace(a, () => b);
  }
  if (f === a060) s = s.replace(/\n*$/, '\n') + emenda060;
  if (f === a064) s = s.replace(/\n*$/, '\n') + emenda064;
  saida[f] = s;
}

// o razão: a ADR-089 tem a seção de gatilhos com "Nenhum." — o recorte sobe 1, e a linha das
// menções que negam um gatilho sobe 1 e a cita; as vindas e as que contam não mudam.
const R = 'docs/dividas.md';
let d = fs.readFileSync(R, 'utf8');
if (d.includes('\r\n')) throw new Error('CRLF no razão');
const uma = (re, rotulo) => {
  const m = d.match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length} ocorrência(s)`);
  return d.match(re);
};
const m3 = uma(/\. Este arquivo é/, 'fim da frase da linha 3');
d = d.replace(m3[0], ', e na T-1, sobre `' + commit + '` mais a ADR-089 e as emendas de ' + data + ' às ADRs 060 e 064. Este arquivo é');
const mc = uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a frase da conta');
d = d.replace(mc[0], 'A conta, em ' + data + ', na T-1:');
const mr = uma(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 'o recorte');
const r = Number(mr[1]);
d = d.replace(mr[0], mr[0].replace(mr[1], String(r + 1)));
const nega = d.split('\n').filter((l) => l.startsWith('| — menção que nega um gatilho'));
if (nega.length !== 1) throw new Error('a linha das menções que negam: ' + nega.length);
const mn = nega[0].match(/\) \| −(\d+) \|$/);
if (!mn) throw new Error('a linha das menções que negam não termina como esperado');
const n0 = Number(mn[1]);
d = d.replace(nega[0], nega[0].slice(0, -mn[0].length) + '; e, na T-1, a ADR-089, *"Nenhum."*) | −' + (n0 + 1) + ' |');
saida[R] = d;

fs.writeFileSync(NOVA, adr089);
for (const [f, s] of Object.entries(saida)) fs.writeFileSync(f, s);
console.log(`ok: ADR-089 nova; emendas na 060 e na 064; índice; razão: recorte ${r} → ${r + 1}, negam −${n0} → −${n0 + 1}`);
