// W-M v1 — roda da raiz do repositório, em três passos:
//   node wm/aplica-wm.mjs testes
//   node wm/aplica-wm.mjs codigo
//   node wm/aplica-wm.mjs docs DD/MM/AAAA <commit-de-partida>
// Os dois primeiros copiam `wm/novos/` e aplicam as trocas do `wm/codigo.json`. Cada troca casa uma vez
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
  const { novos: n, trocas: t } = JSON.parse(fs.readFileSync('wm/codigo.json', 'utf8'));
  for (const p of n[passo]) novo(p, fs.readFileSync('wm/novos/' + p, 'utf8'));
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
const emenda = (n, titulo, corpo) => {
  const p = acha(n);
  const s = ler(p).split('\n').filter((x) => x.startsWith('- **Status:** '));
  if (s.length !== 1) throw new Error('Status da ' + n + ': ' + s.length);
  troca(p, s[0] + '\n', s[0] + ' · **emendada em ' + data + '**: ' + titulo + ' (W-M)\n');
  fim(p, '## Emenda de ' + data + ', W-M — ' + titulo + '\n\n' + corpo);
  troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${titulo} — W-M) |`));
};

emenda('064', 'renomear tem tela, e o que falta espera um pedido', `A tela de renomear nasceu (ADR-067, emenda desta data), e com ela disparou o primeiro gatilho desta ADR. **Renomear está
pago** desde a E-12. Para o resto a condição passa a ser outra, porque uma tela que renomeia não pede as outras três:
**a primeira pessoa que pedir para mudar a ordem das seções, ou para esconder uma sem tirar os produtos dela.** Aí nascem as
rotas de reordenar, ativar e desativar — e reordenar arrasta o outbox do \`catalog\`.
`);
emenda('067', 'a seção se corrige no título dela', `**Renomear e o meio a meio** ficam ao lado do título da seção, sob \`ALTERAR_PRODUTO\`, e abrem no lugar. O que o servidor
devolveu substitui o da lista, sem reler, como a ADR-079 (§2) faz com o produto publicado. O segundo gatilho desta ADR disparou com
isso, e a resposta está na ADR-064, emenda desta data.

**O produto que o lojista tirou da mistura aparece como *"só inteira"*** na linha dele, e só quando a seção aceita meio a meio.
`);
emenda('079', 'o produto, o grupo e a opção se corrigem no lugar', `**O produto aberto a partir do cardápio ganha um "Corrigir" ao lado de cada coisa** — o produto, o grupo e a opção —, sob
\`ALTERAR_PRODUTO\`, no ar e fora dele (ADR-093). Um formulário por vez. Depois de salvar, a tela relê o produto, como nas outras
escritas dela.

**A frase do §3 mudou, porque ficou falsa:** corrigir um grupo no ar já se faz, e o que continua impossível é criar um. Agora ela
diz *"Para criar um grupo novo, tire o produto do ar."* A exceção é a mesma, e só para o grupo novo.

**E a descrição do produto passa a aparecer** na tela dele: até aqui, quem a digitava não a via de novo.
`);
emenda('093', 'as quatro correções têm tela', `O produto, o grupo e a opção se corrigem no produto aberto (ADR-079, emenda desta data), e a seção, no título dela (ADR-067).
Cada formulário nasce preenchido. **O gatilho desta ADR continua:** o corpo não leva a versão que a tela leu.
`);
emenda('094', 'a configuração tem tela', `**O lojista liga o meio a meio no título da seção**, escolhe a conta, e tira ou devolve cada sabor. A tela mostra o aviso dos
Procons quando ele escolhe a mais cara, antes de salvar (Decisão 1), e quais sabores combinam, como o servidor os separou
(Decisão 8). **Continua faltando mostrar a regra a quem compra:** é da tela de lançar o pedido e do 7a.
`);

troca(acha('094'), '**Conta o preço, e não a disponibilidade** (escolha da rodada)', '**Conta o preço, e não a disponibilidade** (confirmado pelo Rafael, 28/12/2026)');

// o front
const PF = 'docs/front/premissas-do-front.md';
troca(PF, 'têm rota desde a E-12 (ADR-093), e não têm tela;', 'têm rota desde a E-12 (ADR-093) e tela desde a W-M, com o meio a meio (ADR-094);');
troca(PF, 'a tela diz *"Para mudar os\ngrupos, tire o produto do ar."*', 'a tela diz *"Para criar um\ngrupo novo, tire o produto do ar."*');
troca(PF, '| a tela da edição, e a rota de remover e de reordenar |', '| a rota de remover e de reordenar |');
troca(PF, '| A exceção do produto no ar vale só para o grupo |', `| Quais sabores combinam é o servidor que diz, e a tela não compara os tamanhos | teste \`6 · mostra os que não combinam…\` (\`MeioAMeioDaSecao.test.tsx\`) |
| A exceção do produto no ar vale só para o grupo novo |`);

// a pergunta ao advogado, que a R-22 deixou citando só o marco 8
troca('docs/propostas/emissao-fiscal-onde-mora-o-certificado.md', '5. **Passa a ser**, se no marco 8 gerar a cobrança do Pix em nome do lojista?', '5. **Passa a ser**, se gerar a cobrança do Pix em nome do lojista? O marco 4 já a gera, para o QR na entrega (H5.3;\n   `pagamento.md`, passo 1), e o marco 8, para o pagamento online.');

// o marco 2
const M2 = 'docs/marcos/marco-2.md';
const comTela = (c, tela, teste, inteiro) => {
  const l = linhaDe(M2, c);
  const p = l.split(' | ');
  if (p.length !== 6 || p[3] !== '—' || !p[4].startsWith('em parte: ') || !p[4].endsWith('. A tela: nenhum')) throw new Error(`a ${c} mudou`);
  p[3] = tela;
  const back = p[4].slice('em parte: '.length, -'. A tela: nenhum'.length);
  p[4] = inteiro ? back + '; ' + teste : 'em parte: ' + back + '; a configuração: ' + teste + '. Montar a pizza numa tela: nenhum';
  troca(M2, l, p.join(' | '));
};
comTela('3.1f', '`ProdutoAberto`', '`FormulariosDeCorrigir.test.tsx` — "1 · o produto abre preenchido, manda os cinco campos, e a tela relê"', true);
comTela('3.1g', '`ProdutoAberto`', '`FormulariosDeCorrigir.test.tsx` — "3 · corrige o nome e os limites do grupo, com o produto no ar" e "4 · muda o preço de um tamanho só: o PUT vai à opção certa"', true);
comTela('3.1h', '`CardapioPorSecao`', '`MeioAMeioDaSecao.test.tsx` — "1 · renomeia a seção no título dela, sem reler o cardápio"', true);
comTela('3.1i', '`MeioAMeioDaSecao`, só a configuração', '`MeioAMeioDaSecao.test.tsx` — "2 · liga o meio a meio: a média já vem escolhida, e o título passa a dizer que está ligado" e "3 · escolher a mais cara mostra o aviso dos Procons antes de salvar, e não impede"', false);
troca(M2, '10 com teste, 4 deles em parte;', '10 com teste, 1 deles em parte;');
troca(M2, 'a 3.1f, a 3.1g, a 3.1h e a 3.1i não têm tela;', 'a 3.1i só tem a tela da configuração;');

// ── o razão: nenhuma linha nova; a 57 e a 58 disparam e se rearmam; a 110 muda o comando ────────
const D = 'docs/dividas.md';
const linha = (n) => linhaDe(D, String(n));
const celulas = (n) => { const c = linha(n).split(' | '); if (c.length !== 5) throw new Error('a ' + n + ' tem ' + c.length + ' colunas'); return c; };
const NOVO = ' Rearmado como: *"**a primeira pessoa que pedir para mudar a ordem das seções, ou para esconder uma sem tirar os produtos dela.**"* (ADR-064, emenda de ' + data + ')';
const TELA = 'a W-M: a tela do cardápio renomeia a seção (`FormulariosDeCorrigir.tsx`), e não reordena, ativa nem desativa. **Reverifica com:** `grep -c "@PutMapping(path = ./categorias" backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/api/controller/CorrecaoDoCardapioController.java` — medido em ' + data + ', na W-M: `1`, o nome';
const c57 = celulas(57);
const c58 = celulas(58);
troca(D, linha(57) + '\n', '');
troca(D, linha(58) + '\n', '');
c57[2] += NOVO; c57[3] = TELA;
c58[2] += NOVO; c58[3] = 'o mesmo da 57. O `renomear` está pago desde a E-12 (ADR-093); `ativar` e `desativar` continuam sem rota';
const l121 = linha(121);
troca(D, l121 + '\n', l121 + '\n' + c57.join(' | ') + '\n' + c58.join(' | ') + '\n');
const c110 = celulas(110);
c110[3] = 'o `Produto.criarGrupo` recobra as invariantes da publicação no `ATIVO`, e o grupo nasce vazio. A frase mudou na W-M: corrigir um grupo no ar já se faz. **Reverifica com:** `grep -c "Para criar um grupo novo" frontend/src/painel/ProdutoAberto.tsx` — medido em ' + data + ', na W-M: `2`, o javadoc e a frase na tela';
troca(D, linha(110), c110.join(' | '));
for (const n of [57, 58, 110]) if ((linha(n).match(/\|/g) || []).length !== 6) throw new Error('pipe na linha ' + n);
const uma = (re, rotulo) => {
  const m = ler(D).match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length}`);
  return ler(D).match(re);
};
troca(D, uma(/\. Este arquivo é/, 'a linha 3')[0], ', e na W-M, sobre `' + commit + '` mais as emendas de ' + data + ' às ADRs 064, 067, 079, 093 e 094. Este arquivo é');
troca(D, uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a conta')[0], 'A conta, em ' + data + ', na W-M:');

grava();
console.log(`ok, docs: ${Object.keys(saida).length} arquivos, ${trocas} trocas; nenhuma linha nova no razão`);
