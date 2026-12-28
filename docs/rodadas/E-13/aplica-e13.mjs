// E-13 v2 — roda da raiz do repositório, em três passos:
//   node e13/aplica-e13.mjs testes
//   node e13/aplica-e13.mjs codigo
//   node e13/aplica-e13.mjs docs DD/MM/AAAA <commit-de-partida>
// Os dois primeiros copiam `e13/novos/` e aplicam as trocas do `e13/codigo.json`. Cada troca casa uma vez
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
  const { novos: n, trocas: t } = JSON.parse(fs.readFileSync('e13/codigo.json', 'utf8'));
  for (const p of n[passo]) novo(p, fs.readFileSync('e13/novos/' + p, 'utf8'));
  for (const { arquivo, de, para } of t[passo]) troca(arquivo, de, para);
  if (passo === 'codigo') {
    // a lista do javadoc contra as anotações do arquivo (escrever-rodada.md, regra 21)
    const T = saida[Object.keys(saida).find((p) => p.endsWith('/TratadorDeErros.java'))];
    const anotadas = (T.match(/^\s*@ExceptionHandler\(/gm) || []).length;
    // a primeira linha da lista nomeia dois
    const listadas = (T.match(/^ \* {3}<li>\{@code /gm) || []).length + 1;
    if (anotadas !== 14 || listadas !== 14) throw new Error(`tratadores: ${anotadas} anotados, ${listadas} na lista`);
    console.log(`tratadores do catalog: ${anotadas} anotados, ${listadas} na lista`);
  }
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
const N94 = 'ADR-094-a-pizza-de-dois-sabores.md';
novo(AD + N94, fs.readFileSync('e13/textos/' + N94, 'utf8').split('<<DATA>>').join(data));
if (saida[AD + N94].includes('<<')) throw new Error('marca sem trocar na 094');

// o índice
const IDX = AD + 'README.md';
const antes = fs.readdirSync(AD).filter((f) => /^ADR-\d{3}-.*\.md$/.test(f)).length;
if (antes !== 92) throw new Error('ADRs antes: ' + antes + ', e não 92');
troca(IDX, linhaDe(IDX, '093') + '\n', linhaDe(IDX, '093') + '\n| 094 | A pizza de dois sabores: a seção liga, a loja escolhe a conta, e a média é o padrão | ✅ aceita · **emenda a 018, a 086 e a 088** |\n');
const noIndice = (n, texto) => troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${texto} — ADR-094) |`));
noIndice('018', 'o item pode ter dois sabores');
noIndice('086', 'o que a fatia 4 e a tela herdam do meio a meio');
noIndice('088', 'a cotação do meio a meio');
troca(IDX, '**Noventa escritas, duas sem objeto', '**Noventa e uma escritas, duas sem objeto');

// as emendas
fim(acha('018'), `## Emenda de ${data}, E-13 — o item pode ter dois sabores

**O item meio a meio é uma linha só** (ADR-094): os campos do produto são os do primeiro sabor, e o segundo vem em
\`outrosSabores\`, com nome, preço e opções próprios. O pedido congela os dois, e a \`regraDoMeioAMeio\` que fez o preço. O
preço unitário deixa de ser, nesse item, a base mais os acréscimos: é a conta da ADR-094, Decisão 6. No item comum, nada
muda.
`);
fim(acha('086'), `## Emenda de ${data}, E-13 — o que as fatias herdam do meio a meio

O meio a meio está feito no \`catalog\` (ADR-094). **A fatia 4 congela \`outrosSabores\` e a \`regraDoMeioAMeio\`**, e **a tela
de lançar mostra a regra antes de fechar o pedido**, porque quem compra tem de sabê-la.
`);
fim(acha('088'), `## Emenda de ${data}, E-13 — a cotação do meio a meio

O item aceita \`outrosSabores\` (ADR-094). Três coisas mudam, e só para ele:

- **dois 400 novos:** mais de dois sabores ou sabor repetido, conferido antes de ler qualquer produto; e escolha diferente
  no que é da pizza inteira;
- **um 409 sem a lista:** os sabores que não se combinam nesta loja. Ele sai depois da lista do que caiu, e um 400 de outro item
  vence os dois. No mesmo item, não: a escolha diferente só é conferida com os dois sabores à venda e numa seção que os
  aceita juntos;
- **uma ida a mais ao banco por item meio a meio**, para ler a seção. O item comum continua numa só.

No 409 com a lista, o \`produtoId\` é o do sabor que caiu, e os dois sabores têm o mesmo \`item\`.
`);

// o domínio
const CAT = 'docs/dominio/catalogo.md';
troca(CAT, '├── modoDeControle            SEM_CONTROLE | QUALITATIVO | QUANTITATIVO\n', '├── modoDeControle            SEM_CONTROLE | QUALITATIVO | QUANTITATIVO\n├── foraDoMeioAMeio           a exceção à seção (ADR-094)\n');
troca(CAT, '├── estabelecimentoId, nome, ordem, ativa\n', '├── estabelecimentoId, nome, ordem, ativa\n└── meioAMeio                 MEDIA | MAIS_CARA, ou nada: não aceita (ADR-094)\n');
troca(CAT, `**O preço não varia por modalidade** (ADR-024).`, `**O item meio a meio tem outra conta** (E-13, ADR-094). O preço de cada sabor é a base com as escolhas obrigatórias; a regra
da seção faz deles um só, a média ou o maior; cada adicional soma inteiro, uma vez; e o acréscimo negativo de um adicional
vale pela parte do sabor — menos no grupo opcional de escolha única, em que ele vale inteiro, dito em um sabor ou nos
dois. Grupo de escolha única é da pizza inteira, e grupo de várias escolhas é de uma metade.

**O preço não varia por modalidade** (ADR-024).`);
troca(CAT, 'cotar(estabelecimentoId, [ { produtoId, quantidade, opcoesEscolhidas[] } ])', 'cotar(estabelecimentoId, [ { produtoId, quantidade, opcoesEscolhidas[], outrosSabores[]? } ])');
troca(CAT, '| Produto inexistente | **409** | Igual ao de outra loja: as duas respondem o mesmo (M7, ADR-088) |\n', `| Produto inexistente | **409** | Igual ao de outra loja: as duas respondem o mesmo (M7, ADR-088) |
| Meio a meio com mais de dois sabores, com o mesmo duas vezes, com bordas diferentes, ou com tamanhos diferentes que os dois têm | **400** | Pedido malformado (ADR-094) |
| Meio a meio de sabores que não se combinam: seção que não aceita, seções diferentes, sabor tirado, ou tamanho escolhido que um dos dois não tem | **409** | O lojista configura, e pode ter mudado (ADR-094) |
`);
troca(CAT, 'cliente com a lista do que caiu, para reconfirmação (ADR-018).\n', `cliente com a lista do que caiu, para reconfirmação (ADR-018).

**O meio a meio tem um 409 sem a lista** (ADR-094): os sabores que não se combinam. O \`detail\` os nomeia.
`);
const PED = 'docs/dominio/pedido.md';
troca(PED, '| opções escolhidas: nome e acréscimo | catálogo | "Sem cebola" sumiria se a opção fosse removida |\n', `| opções escolhidas: nome e acréscimo | catálogo | "Sem cebola" sumiria se a opção fosse removida |
| no meio a meio, o outro sabor — nome, preço e opções — e a regra da conta (ADR-094) | catálogo | A loja troca a média pela mais cara, e ninguém explica o preço antigo |
`);

// o PRD e o marco 2
troca('docs/PRD.md', '(decisão de 27/12/2026: rodada própria, antes do pedido — ADR-093)', '— a média dos dois, por padrão, ou o preço do mais caro —, e a regra aparece para quem compra (ADR-094)');
const M2 = 'docs/marcos/marco-2.md';
const l31i = linhaDe(M2, '3.1i');
if (!l31i.endsWith(' | — | — | nenhum | — |')) throw new Error('a 3.1i mudou');
troca(M2, l31i, l31i.replace('(ADR-093)', '(ADR-093, ADR-094)').replace(' | — | — | nenhum | — |', ' | `PUT …/categorias/{categoriaId}/meio-a-meio`, `PUT …/produtos/{produtoId}/meio-a-meio`, `GET …/categorias/{categoriaId}/meio-a-meio` e `POST …/catalog/quote` | — | em parte: `MeioAMeioIT` — "1 · ligada sem dizer a regra, a seção vende pela média: 55 com 85 dá 70, e o segundo sabor vem na linha" e "2 · a loja troca para o mais caro, e a mesma pizza custa 85". A tela: nenhum | — |'));
troca(M2, '9 com teste, 3 deles em parte; 2 exercidos,', '10 com teste, 4 deles em parte; 2 exercidos,');
troca(M2, 'a 3.1f, a 3.1g e a 3.1h não têm tela; a 3.2d não foi exercida; a 3.1i não tem nada (ADR-093).', 'a 3.1f, a 3.1g, a 3.1h e a 3.1i não têm tela; a 3.2d não foi exercida.');

// o que a rodada torna falso
const FOTO = 'docs/propostas/o-cardapio-por-foto.md';
const f0 = ler(FOTO);
const i0 = f0.indexOf('- **O meio a meio.** O PRD o pede desde 27/12/2026');
const i1 = f0.indexOf('## 4. O que a ADR tem de resolver');
if (i0 < 0 || i1 < i0) throw new Error('a proposta da foto mudou');
troca(FOTO, f0.slice(i0, i1), `- **O meio a meio — feito na E-13 (ADR-094).** Liga-se na seção, com a média ou a mais cara. **A regra raramente está
  escrita no cardápio:** a leitura pergunta, e não deduz. E ela tem de escrever o tamanho com o mesmo nome em todas as
  pizzas, porque é pelo nome que os dois sabores se casam.

`);

// ── o razão ─────────────────────────────────────────────────────────────────────────────────────
const D = 'docs/dividas.md';
const sec = saida[AD + N94].split('## Gatilho escrito')[1].trim().split(/\n\s*\n/).map((x) => x.replace(/\s*\n\s*/g, ' ').trim());
if (sec.length !== 2) throw new Error('gatilhos da 094: ' + sec.length);
if (ler(D).split('\n').some((l) => /^\| 15[6-9] \| /.test(l))) throw new Error('já há linha 156 ou adiante');
const linha = (n) => linhaDe(D, String(n));
const MODELO = 'backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/domain/model/';
const l156 = `| 156 | ADR-094, seção "Gatilho escrito" | *"${sec[0]}"* | o limite é a constante \`SABORES\`, e nenhuma loja pediu três. **Reverifica com:** \`grep -c "SABORES = 2" ${MODELO}MeioAMeio.java\` — medido em ${data}, na E-13: \`1\` | o limite por seção, e a tela que o pergunta |`;
const l157 = `| 157 | ADR-094, seção "Gatilho escrito" | *"${sec[1]}"* | o tamanho é um grupo de cada produto, e o par se faz pelo nome. **Sem comando:** a condição é do mundo; a leitura do \`…/meio-a-meio\` mostra ao lojista as que não combinam (Decisão 8), e é por ela que isto chega; relido em ${data}, na E-13. | o tamanho como dado da seção |`;
troca(D, linha(155) + '\n', linha(155) + '\n' + l156 + '\n' + l157 + '\n');
troca(D, linha(27), linha(27).replace('Hoje só a rota de criar escreve nela.', 'Desde a E-13 ela tem dois que alteram: renomear (ADR-093) e o meio a meio (ADR-094).'));
if (!linha(27).includes('Desde a E-13')) throw new Error('a 27 não casou');
for (const n of [27, 156, 157]) if ((linha(n).match(/\|/g) || []).length !== 6) throw new Error('pipe na linha ' + n);
troca(D, 'e, na E-11, a ADR-092 — linha 154) | **+54** |', 'e, na E-11, a ADR-092 — linha 154; e, na E-13, a ADR-094 — linha 157) | **+55** |');
const uma = (re, rotulo) => {
  const m = ler(D).match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length}`);
  return ler(D).match(re);
};
troca(D, uma(/\. Este arquivo é/, 'a linha 3')[0], ', e na E-13, sobre `' + commit + '` mais a ADR-094 e as emendas de ' + data + ' às ADRs 018, 086 e 088. Este arquivo é');
troca(D, uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a conta')[0], 'A conta, em ' + data + ', na E-13:');
const soma = (re, n, rotulo) => {
  const m = uma(re, rotulo);
  troca(D, m[0], m[0].replace(m[1], String(Number(m[1]) + n)));
  return Number(m[1]);
};
const r = soma(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 1, 'o recorte');
const v = soma(/\| \*\*= linhas da tabela vindas do recorte estreito\*\* \| \*\*(\d+)\*\* \|/, 1, 'as vindas');
const c = soma(/\| \*\*= linhas da tabela que contam\*\* \| \*\*(\d+)\*\* \|/, 2, 'as que contam');
troca(D, uma(/\*\*A tabela tem 155 linhas numeradas:\*\* as (\d+) que contam/, 'as numeradas')[0], '**A tabela tem 157 linhas numeradas:** as ' + (c + 2) + ' que contam');

grava();
console.log(`ok, docs: ${Object.keys(saida).length} arquivos, ${trocas} trocas; recorte ${r} → ${r + 1}; vindas ${v} → ${v + 1}; contam ${c} → ${c + 2}; numeradas 155 → 157`);
