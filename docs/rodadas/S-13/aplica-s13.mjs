// S-13 v1 — roda da raiz do repositório, uma vez:
//   node s13/aplica-s13.mjs DD/MM/AAAA <commit-de-partida>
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
  troca(p, s[0] + '\n', s[0] + ' · **emendada em ' + data + '**: ' + titulo + ' (S-13)\n');
  fim(p, '## Emenda de ' + data + ', S-13 — ' + titulo + '\n\n' + corpo);
  troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${titulo} — S-13) |`));
};

emenda('084', 'cada rodada deixa a sua linha de medidas', `O método tinha regras para achar erro, e nenhuma conta por rodada que mostrasse se elas funcionam. **O Rafael pediu três medidas por rodada em
28/12/2026:** se o pacote entrou como veio; quantas perguntas a rodada fez a ele, e em quantas paradas; e que defeitos já estavam no
\`main\`, sem registro, quando ela os achou. Cada rodada escreve uma linha no \`docs/rodadas/MEDIDAS.md\`, que diz como cada uma se conta.
O \`aplicar-rodada.md\`, passo 12, manda escrevê-la, e a mesma linha fecha o relatório do chat. **Nenhuma delas é meta.** O corpo fica
como está.
`);

// a tabela: as linhas das rodadas que já têm relatório saem do próprio relatório
const RD = 'docs/rodadas/';
const medir = (r) => {
  const texto = fs.readFileSync(`${RD}${r}/RELATORIO.md`, 'utf8').replace(/\r\n/g, '\n');
  const cab = texto.match(/\*\*Aplicada em:\*\* (\d{2}\/\d{2}\/\d{4})[\s\S]*?\*\*versão do pacote:\*\* (v\d+)/);
  if (!cab) throw new Error('cabeçalho do relatório da ' + r);
  const parte = texto.split(/^## Perguntas ao Rafael.*$/m)[1];
  const linhas = parte === undefined ? '—' : parte.split(/^## /m)[0].split('\n').filter((l) => l.startsWith('| ')).slice(1).length;
  const maos = fs.readdirSync(RD + r).filter((f) => f.startsWith('maos-')).length;
  const veio = cab[2] === 'v1' && maos === 0 ? 'sim' : 'não';
  return `| ${r} | ${cab[1]} | ${cab[2]} | ${veio} | ${linhas} · — | — |`;
};
const FIXAS = ['R-22', 'E-11', 'W-L', 'E-12', 'E-13', 'E-14', 'E-15', 'W-M'];
const DEPOIS = ['R-23', 'R-24', 'N-2'].filter((r) => fs.existsSync(`${RD}${r}/RELATORIO.md`));
const medidas = [...FIXAS, ...DEPOIS].map(medir);
const ALVO = RD + 'MEDIDAS.md';
if (fs.existsSync(ALVO)) throw new Error('já existe: ' + ALVO);
const modelo = fs.readFileSync('s13/MEDIDAS.md', 'utf8');
if (modelo.split('<<LINHAS>>').length !== 2) throw new Error('o modelo mudou');
saida[ALVO] = modelo.replace('<<LINHAS>>', () => medidas.join('\n')).replace('<<DATA>>', () => data);

// quem manda escrever a linha
const AP = '.claude/skills/metodo-delivery-platform/aplicar-rodada.md';
troca(AP, `    do \`docs/rodadas/README.md\`. A contagem de arquivos que o pacote prevê para o commit não inclui
    essa pasta. Depois, a pasta original vai para \`_to_delete/\`, que o git ignora. Não se apaga.
    Rodada de medição não tem commit: a pasta dela entra em \`docs/rodadas/\` no commit da rodada que
`, `    do \`docs/rodadas/README.md\`. **E uma linha no \`docs/rodadas/MEDIDAS.md\`**, contada como ele manda.
    A contagem de arquivos que o pacote prevê para o commit não inclui a pasta nem essa linha.
    Depois, a pasta original vai para \`_to_delete/\`, que o git ignora. Não se apaga.
    Rodada de medição não tem commit: a pasta e a linha dela entram em \`docs/rodadas/\` no commit da rodada que
`);
troca('.claude/agents/revisor-de-diff.md', '   salvo `docs/rodadas/<RODADA>/`, que o passo 12 manda guardar.', '   salvo `docs/rodadas/<RODADA>/` e a linha do `docs/rodadas/MEDIDAS.md`, que o passo 12 manda guardar.');
troca(AP, `resposta dele · o que ficou de fora, e por quê · o estado final (\`git status --short\`,
\`git log --oneline -1\`).
`, `resposta dele · o que ficou de fora, e por quê · o estado final (\`git status --short\`,
\`git log --oneline -1\`) · **por último, a linha da rodada no \`docs/rodadas/MEDIDAS.md\`**.
`);
troca(RD + 'README.md', `- **\`RELATORIO.md\`** — o relatório resumido, na forma abaixo.
`, `- **\`RELATORIO.md\`** — o relatório resumido, na forma abaixo.

**Ao lado das pastas, o [\`MEDIDAS.md\`](MEDIDAS.md)**: uma linha por rodada, desde a R-22 (S-13).
`);

// o cabeçalho do razão
troca('docs/dividas.md', '. Este arquivo é', ', e na S-13, sobre `' + commit + '` mais a emenda de ' + data + ' à ADR-084. Este arquivo é');

grava();
console.log(`ok: ${Object.keys(saida).length} arquivos, ${trocas} trocas, 1 deles novo; ${medidas.length} linhas de medidas`);
console.log(medidas.join('\n'));
