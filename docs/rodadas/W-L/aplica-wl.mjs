// W-L v1 — roda da raiz do repositório, em três passos:
//   node wl/aplica-wl.mjs testes
//   node wl/aplica-wl.mjs codigo
//   node wl/aplica-wl.mjs docs DD/MM/AAAA <commit-de-partida>
// Os dois primeiros copiam `wl/novos/` e aplicam as trocas do `wl/codigo.json`. Cada troca casa uma vez
// só, e nada é escrito antes de todas casarem.
import fs from 'node:fs';
import path from 'node:path';
const [passo, data, commit] = process.argv.slice(2);
if (!['testes', 'codigo', 'docs'].includes(passo)) throw new Error('passe o passo: testes, codigo ou docs');
const saida = {};
let trocas = 0;
let novos = 0;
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
const novo = (p, texto) => {
  if (fs.existsSync(p) || p in saida) throw new Error('já existe: ' + p);
  if (texto.includes('\r\n')) throw new Error('CRLF no pacote: ' + p);
  saida[p] = texto;
  novos += 1;
};
const grava = () => {
  for (const [p, t] of Object.entries(saida)) {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, t);
  }
};

if (passo !== 'docs') {
  const { novos: n, trocas: t } = JSON.parse(fs.readFileSync('wl/codigo.json', 'utf8'));
  for (const p of n[passo]) novo(p, fs.readFileSync('wl/novos/' + p, 'utf8'));
  for (const { arquivo, de, para } of t[passo]) troca(arquivo, de, para);
  grava();
  console.log(`ok, ${passo}: ${novos} arquivos novos, ${trocas} trocas em ${Object.keys(saida).length - novos} arquivos`);
  process.exit(0);
}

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
const noIndice = (n, texto, adr) => troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${texto} — W-L) |`));
noIndice('082', 'a seção tem nove blocos, e os rótulos, um módulo');
noIndice('090', 'o olho da senha veio com a W-L');
noIndice('092', 'as cinco rotas têm tela');

// as emendas
for (const [q, texto] of [['082', 'a seção tem nove blocos, e os rótulos, um módulo'], ['090', 'o olho da senha veio com as telas da loja'], ['092', 'as cinco rotas têm tela']]) {
  troca(acha(q), '- **Status:** aceita\n', `- **Status:** aceita · **emendada em ${data}**: ${texto} (W-L)\n`);
}
fim(acha('082'), `## Emenda de ${data}, W-L — a seção ganha o que o cadastro gravou

**São nove blocos, e não quatro:** os dados da loja, o documento, o horário, o fuso, as modalidades, o pedido mínimo, o
desconto, o troco e as áreas. Cada um continua lendo e salvando o seu sub-recurso (§1), e os cinco novos são os da ADR-092.

- **O bloco do documento só aparece para o administrador**, pelo papel que a lista de lojas devolve. É conveniência: quem
  recusa é o servidor. Quem trocou vem como identificador, e a tela não o mostra.
- **Salvar as modalidades relê o mínimo e o desconto quando uma modalidade entra ou sai**, porque é só aí que o servidor os
  muda. É também só aí que se perde o que estiver digitado e não salvo nesses dois. A tela avisa, antes de salvar, o que sai
  e o que entra.
- **A recusa sai da tela quando o campo muda**, como a ADR-067 §5 manda, em todos os blocos, o do horário entre eles.
- **O nome novo vai para o seletor de lojas sem reler a lista**: reler remontaria o painel e apagaria o *"salvo"*.

**Os rótulos das modalidades saíram das telas** para o \`frontend/src/painel/listasDaLoja.ts\`, com os do fuso, do tipo de
operação e das formas de pagar: esta seria a terceira cópia, e o §4 já não vale nessa parte. **E o
bloco das modalidades mostra as duas conhecidas mesmo quando a leitura não as traz**, porque é nele que a loja volta a
aceitar uma. No pedido mínimo, o §4 vale como está.
`);
fim(acha('090'), `## Emenda de ${data}, W-L — o olho da senha veio antes

**O Rafael pediu o olho junto das telas da loja, em 27/12/2026.** Mostrar a senha digitada, no login e no cadastro da conta,
está feito: ela nasce escondida, o olho a mostra, a escolha não é guardada, e enviar o formulário a esconde de novo.
Mostrada, ela não passa pelo corretor ortográfico do navegador. **Trocar a senha com a sessão aberta continua** como a Decisão 5 a deixou, antes do primeiro
lojista.
`);
fim(acha('092'), `## Emenda de ${data}, W-L — as cinco rotas têm tela

Os cinco sub-recursos estão na **Configuração da loja** (ADR-082, emenda desta data), e a tela relê o mínimo e o desconto
quando uma modalidade entra ou sai — o caso em que as Consequências pedem a releitura, porque só aí o servidor os muda.
`);

// o front e o marco 1
const PF = 'docs/front/premissas-do-front.md';
troca(PF, 'o `typecheck`, pelo `Record<Fuso, string>` do `CadastroDeLojaPage`;', 'o `typecheck`, pelo `Record<Fuso, string>` do `listasDaLoja.ts`;');
troca(PF, '| A exceção do produto no ar vale só para o grupo |', `| A senha mostrada não passa pelo corretor do navegador, e mostrar não envia o formulário | testes \`2 · conferir a senha não envia…\` e \`3 · mostrada, a senha não passa pelo corretor…\` (\`CampoDeSenha.test.tsx\`) |
| A exceção do produto no ar vale só para o grupo |`);
const M1 = 'docs/marcos/marco-1.md';
troca(M1, 'e `PUT …/settings/modalidades` | `CadastroDeLojaPage` |', 'e `PUT …/settings/modalidades` | `CadastroDeLojaPage`, `ConfiguracaoDaLoja` |');
const l = linhaDe(M1, '1.2i');
const partes = l.split(' | ');
if (partes.length !== 6 || partes[3] !== '—' || !partes[4].startsWith('em parte: ') || !partes[4].endsWith('. A tela: nenhum')) throw new Error('a 1.2i mudou');
partes[3] = '`ConfiguracaoDaLoja`';
partes[4] = partes[4].slice('em parte: '.length, -'. A tela: nenhum'.length) + '; `BlocosDoCadastro.test.tsx` — "1 · corrige os quatro dados: manda os quatro, mostra o que voltou, e o nome vai para o painel", "7 · tirar a retirada avisa antes; ao salvar, o mínimo e o desconto são lidos de novo" e "10 · corrige o troco, com a vírgula"';
troca(M1, l, partes.join(' | '));
troca(M1, '18 com teste, 5 deles\nem parte;', '18 com teste, 4 deles\nem parte;');
troca(M1, 'a 2.2d e a 1.2i não têm tela.', 'a 2.2d não tem tela.');

// ── o razão: nenhuma linha nova; a 116 dispara e está paga, a 117 e a 152 mudam o que mostram ───
const D = 'docs/dividas.md';
const linha = (n) => linhaDe(D, String(n));
const celulas = (n) => { const c = linha(n).split(' | '); if (c.length !== 5) throw new Error('a ' + n + ' tem ' + c.length + ' colunas'); return c; };
const F4 = 'disparou e foi resolvido sem o TanStack Query nem decisão escrita |';
troca(D, F4, F4.slice(0, -2) + '. Na W-L, mais dois casos, resolvidos à mão: o nome da loja vai para a lista já lida (`renomearLoja`), e a modalidade que entra ou sai remonta o mínimo e o desconto (ADR-082, emenda da W-L) |');
const c116 = celulas(116);
troca(D, linha(116) + '\n', '');
const l115 = linha(115);
troca(D, l115 + '\n', l115 + '\n' + [c116[0], c116[1], c116[2],
  'a W-L: os blocos do cadastro seriam a terceira tela, e os rótulos foram para o `frontend/src/painel/listasDaLoja.ts`. **Reverifica com:** `grep -rln "RETIRADA: \'Retirada\'" frontend/src` — medido em ' + data + ', na W-L: um arquivo. *Até a W-L esta linha estava em "Não", com dois arquivos.*',
  'ADR-082, emenda de ' + data + ' (W-L) |'].join(' | ') + '\n');
const c117 = celulas(117);
c117[3] = 'a seção tem um botão de salvar por bloco, e nove blocos desde a W-L. **Reverifica com:** `grep -c "^export function Bloco" frontend/src/painel/BlocosDoCadastro.tsx` — medido em ' + data + ', na W-L: `5`; os outros quatro são da W-K e da W-H';
troca(D, linha(117), c117.join(' | '));
const c152 = celulas(152);
c152[3] = '**o primeiro item está feito** desde a W-L: o olho, no login e no cadastro da conta (`CampoDeSenha.tsx`). O `identity` não troca senha. ' + c152[3].slice(c152[3].indexOf('**Reverifica com:**')).replace(/medido em \d{2}\/\d{2}\/\d{4}, na R-22/, 'medido em ' + data + ', na W-L');
c152[4] = 'trocar a senha com a sessão aberta |';
if (!c152[3].includes('na W-L: vazio')) throw new Error('a 152 não casou');
troca(D, linha(152), c152.join(' | '));
for (const n of [116, 117, 152]) if ((linha(n).match(/\|/g) || []).length !== 6) throw new Error('pipe na linha ' + n);
const uma = (re, rotulo) => {
  const m = ler(D).match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length}`);
  return ler(D).match(re);
};
troca(D, uma(/\. Este arquivo é/, 'a linha 3')[0], ', e na W-L, sobre `' + commit + '` mais as emendas de ' + data + ' às ADRs 082, 090 e 092. Este arquivo é');
troca(D, uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a conta')[0], 'A conta, em ' + data + ', na W-L:');

grava();
console.log(`ok, docs: ${Object.keys(saida).length} arquivos, ${trocas} trocas; nenhuma linha nova no razão`);
