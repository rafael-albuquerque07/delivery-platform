// E-14 v1 — roda da raiz do repositório, em três passos:
//   node e14/aplica-e14.mjs testes
//   node e14/aplica-e14.mjs codigo
//   node e14/aplica-e14.mjs docs DD/MM/AAAA <commit-de-partida>
// Os dois primeiros copiam `e14/novos/` e aplicam as trocas do `e14/codigo.json`. Cada troca casa uma vez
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
  const { novos: n, trocas: t } = JSON.parse(fs.readFileSync('e14/codigo.json', 'utf8'));
  for (const p of n[passo]) novo(p, fs.readFileSync('e14/novos/' + p, 'utf8'));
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
  troca(p, s[0] + '\n', s[0] + ' · **emendada em ' + data + '**: ' + titulo + ' (E-14)\n');
  fim(p, '## Emenda de ' + data + ', E-14 — ' + titulo + '\n\n' + corpo);
  troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${titulo} — E-14) |`));
};

emenda('094', 'a escolha da pizza inteira custa o maior preço', `**Decisão do Rafael, de 28/12/2026: a escolha da pizza inteira cobra sempre o maior preço.** Vale para o grupo opcional de escolha
única, como a borda. Com o Catupiry a 8 na Calabresa e a 10 no Camarão, a borda custa 10, dita na Calabresa, no Camarão ou nas
duas. Se só um dos sabores tem a opção, vale o preço dele.

**Muda o passo 3 da Decisão 6**, que dizia que a borda dita em um só sabor custava o preço daquele sabor. O adicional de uma
metade — o grupo de várias escolhas, como o bacon — continua com o preço do sabor em que foi dito.

| Calabresa Grande 55, Camarão Grande 85 | Média | Mais cara |
|---|---|---|
| borda de 8 na Calabresa e de 10 no Camarão, dita em uma ou nas duas | 80 | 95 |

**O desconto não muda** (passo 4): cada sabor que tem a opção desconta a parte do valor dele. Se a mesma opção soma em um sabor
e desconta no outro, valem as duas contas: soma inteiro o preço de um, e desconta a parte do outro (escolha da rodada).

**Conta o preço, e não a disponibilidade** (escolha da rodada): se a borda acabou só no Camarão e o pedido a diz na Calabresa, ela
é vendida, e pelo mesmo valor.
`);
emenda('086', 'a linha não guarda o preço da borda cobrada pelo outro sabor', `**A fatia 4 herda mais um cuidado.** No meio a meio, a borda dita na Calabresa, onde custa 8, é cobrada a 10 se no Camarão ela
custa 10 (ADR-094, emenda desta data). A linha da cotação traz a opção com os 8, e o total com os 10. O desconto da pizza inteira
tem o mesmo efeito desde a E-13. **Guardar só as opções escolhidas não explica o preço depois**, e o pedido não volta ao catálogo
para o explicar (\`pedido.md\`, §5). A tela de lançar mostra o preço que a cotação devolveu, e não soma os acréscimos.
`);

// o domínio
troca('docs/dominio/catalogo.md', `cada adicional soma inteiro, uma vez; e o acréscimo negativo de um adicional
vale pela parte do sabor — menos no grupo opcional de escolha única, em que ele vale inteiro, dito em um sabor ou nos
dois.`, `cada adicional soma inteiro, uma vez; e o acréscimo negativo de um adicional
vale pela parte do sabor. **No grupo opcional de escolha única**, dizer em um sabor é dizer nos dois: o desconto vale inteiro,
e o acréscimo, pelo maior preço (E-14).`);

troca('docs/dominio/pedido.md', 'e a regra da conta (ADR-094) |', 'e a regra da conta (ADR-094); as opções escolhidas não bastam para refazer o preço (ADR-086, emenda da E-14) |');

// o cabeçalho do razão
troca('docs/dividas.md', '. Este arquivo é', ', e na E-14, sobre `' + commit + '` mais as emendas de ' + data + ' às ADRs 086 e 094. Este arquivo é');

// a armadilha que a E-3b deixou velha
troca('CLAUDE.md', 'desde a G-C3a (ADR-052) — o único do repositório. Toda gravação', 'desde a G-C3a (ADR-052), e o `CategoriaDocumento` também, desde que nasceu (ADR-064). Toda gravação');

grava();
console.log(`ok, docs: ${Object.keys(saida).length} arquivos, ${trocas} trocas; nenhuma linha no razão`);
