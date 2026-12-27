// E-12 v1 — roda da raiz do repositório, em três passos:
//   node e12/aplica-e12.mjs testes
//   node e12/aplica-e12.mjs codigo
//   node e12/aplica-e12.mjs docs DD/MM/AAAA <commit-de-partida>
// Os dois primeiros copiam `e12/novos/` e aplicam as trocas do `e12/codigo.json`. Cada troca casa uma vez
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
  const { novos: n, trocas: t } = JSON.parse(fs.readFileSync('e12/codigo.json', 'utf8'));
  for (const p of n[passo]) novo(p, fs.readFileSync('e12/novos/' + p, 'utf8'));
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
const N93 = 'ADR-093-o-cardapio-se-corrige-e-marcar-nao-e-alterar.md';
novo(AD + N93, fs.readFileSync('e12/textos/' + N93, 'utf8').split('<<DATA>>').join(data));
if (saida[AD + N93].includes('<<')) throw new Error('marca sem trocar na 093');

// o índice
const IDX = AD + 'README.md';
const antes = fs.readdirSync(AD).filter((f) => /^ADR-\d{3}-.*\.md$/.test(f)).length;
if (antes !== 91) throw new Error('ADRs antes: ' + antes + ', e não 91');
troca(IDX, linhaDe(IDX, '092') + '\n', linhaDe(IDX, '092') + '\n| 093 | O cardápio se corrige, e marcar o que acabou não é alterar o produto | ✅ aceita · **emenda a 011, a 064, a 077 e a 086** |\n');
const noIndice = (n, texto) => troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${texto} — ADR-093) |`));
noIndice('011', 'a `MARCAR_DISPONIBILIDADE`');
noIndice('064', 'renomear tem rota');
noIndice('077', 'o grupo e a opção se corrigem');
noIndice('086', 'o meio a meio vem antes da fatia 4');
troca(IDX, '**Oitenta e nove escritas, duas sem objeto', '**Noventa escritas, duas sem objeto');

// as emendas
fim(acha('011'), `## Emenda de ${data}, E-12 — a \`MARCAR_DISPONIBILIDADE\`

**Marcar o que acabou ganha permissão própria** (ADR-093, Decisão 4), que não altera o produto nem o preço. No
\`catalog\`, marcar aceita ela ou a \`ALTERAR_PRODUTO\`. O fundador a recebe com as outras; a migration \`V11\` do
\`merchant\` a deu a todo membro que já tinha a \`ALTERAR_PRODUTO\`; e o convite a oferece.

**É a primeira permissão que é parte de outra**, e a sobreposição é de propósito: quem já marcava não perde nada.
`);
fim(acha('064'), `## Emenda de ${data}, E-12 — renomear tem rota

\`PUT /categorias/{categoriaId}\`, sob \`ALTERAR_PRODUTO\` (ADR-093). **Veio antes da tela que o gatilho esperava**, porque a
ADR-090 pediu que tudo o que se cadastra se corrija. Reordenar, ativar e desativar continuam como esta ADR os deixou.
`);
fim(acha('077'), `## Emenda de ${data}, E-12 — o grupo e a opção se corrigem

*"Nada se corrige nem se remove"* vale agora pela metade: **corrige-se** o nome e os limites do grupo, e o nome e o
acréscimo da opção (ADR-093), com a mesma recobrança desta ADR no produto publicado. **Remover** continua sem rota, e o
segundo gatilho continua de pé.
`);
fim(acha('086'), `## Emenda de ${data}, E-12 — a fatia 4 espera o meio a meio

Decisão do Rafael, de 27/12/2026: a pizza de dois sabores (PRD, H3.1) tem rodada própria **antes da fatia 4**, porque o
pedido congela itens e preços (ADR-093, Decisão 5). Antes dela vieram a edição da loja (ADR-092) e a do cardápio
(ADR-093). As fatias não mudam de número nem de conteúdo.
`);

// o domínio
const CAT = 'docs/dominio/catalogo.md';
troca(CAT, `**Renomear, reordenar, ativar e desativar continuam só no agregado**, e o motivo de
\`reordenar\``, `**Renomear tem rota desde a E-12** (ADR-093). **Reordenar, ativar e desativar continuam só no agregado**, e o motivo de
\`reordenar\``);
troca(CAT, '(G-C2, 06/10/2026). Exige `ALTERAR_PRODUTO`.', `(G-C2, 06/10/2026). Exige \`MARCAR_DISPONIBILIDADE\` ou \`ALTERAR_PRODUTO\` (E-12, ADR-093): a
primeira só marca, e não alcança o preço.`);
troca(CAT, '**O produto aponta para uma categoria que existe, e da mesma loja** (ADR-066).', `**O que o comerciante cadastra no cardápio ele corrige** (E-12, ADR-093), sob \`ALTERAR_PRODUTO\`: o produto — seção, nome,
descrição, preço e modo de controle —, o grupo — nome e limites —, a opção — nome e acréscimo — e o nome da seção. No
produto \`ATIVO\`, a correção recobra as invariantes da publicação e é recusada inteira se uma não valer; em rascunho e
fora do ar, passa. A opção corrigida mantém a disponibilidade; o produto que vira \`SEM_CONTROLE\` volta a \`DISPONIVEL\`.
Nenhum pedido muda: ele congelou o nome e o preço (ADR-018).

**O produto aponta para uma categoria que existe, e da mesma loja** (ADR-066).`);
const DOM = 'docs/dominio/estabelecimento.md';
troca(DOM, 'Exatamente as de H2.1, mais três:', 'Exatamente as de H2.1, mais quatro:');
troca(DOM, 'CONFIGURAR_LOJA\nLANCAR_PEDIDO\n```\n', `CONFIGURAR_LOJA
LANCAR_PEDIDO
MARCAR_DISPONIBILIDADE
\`\`\`

> **\`MARCAR_DISPONIBILIDADE\` nasce da H3.2** (E-12, ADR-093): marcar o que acabou sem alterar o produto nem o preço. É
> parte da \`ALTERAR_PRODUTO\`, que continua marcando. O fundador a recebe com as outras, a migration \`V11\` a deu a quem
> já tinha a \`ALTERAR_PRODUTO\`, e **a tela de convite a oferece**: é para o dono dá-la ao atendente.
`);

// o PRD e o marco 2
const PRD = 'docs/PRD.md';
troca(PRD, '- Renomear uma seção do cardápio (ADR-090)\n', `- Renomear uma seção do cardápio (ADR-090)
- Pizza meio a meio: dois sabores que já estão no cardápio, num item só, com a regra de preço que a loja usa (decisão de 27/12/2026: rodada própria, antes do pedido — ADR-093)
`);
const M2 = 'docs/marcos/marco-2.md';
const preenche = (c, resto) => {
  const l = linhaDe(M2, c);
  if (!l.endsWith(' | — | — | nenhum | — |')) throw new Error(`a ${c} mudou`);
  troca(M2, l, l.replace(' | — | — | nenhum | — |', ' | ' + resto + ' | — |'));
};
const IT = '`CorrecaoDoCardapioIT` — ';
preenche('3.1f', '`PUT …/catalog/produtos/{produtoId}` | — | em parte: ' + IT + '"1 · corrige nome, descrição, seção e preço de um produto no cardápio, e ele continua no cardápio". A tela: nenhum');
preenche('3.1g', '`PUT …/grupos/{grupoId}` e `PUT …/opcoes/{opcaoId}` | — | em parte: ' + IT + '"4 · corrige o nome e os limites do grupo; o máximo além das opções é 400 no cardápio" e "5 · muda o preço de um tamanho, e os outros ficam — e a cotação passa a usar o novo". A tela: nenhum');
preenche('3.1h', '`PUT …/catalog/categorias/{categoriaId}` | — | em parte: ' + IT + '"7 · renomeia a seção: os produtos dela ficam nela; a de outra loja responde igual à inexistente". A tela: nenhum');
preenche('3.2d', 'as duas de `…/disponibilidade`, sob `MARCAR_DISPONIBILIDADE` | `ConvidarParaEquipe`, que a oferece, e a seção Disponibilidade | ' + IT + '"8 · quem só tem MARCAR_DISPONIBILIDADE marca o produto e a opção, e não corrige nada"; `ConvidarParaEquipe.test.tsx` — "E-12 · quem tem MARCAR_DISPONIBILIDADE a oferece, separada de alterar o produto (3.2d)"');
troca(M2, linhaDe(M2, '3.1h') + '\n', linhaDe(M2, '3.1h') + '\n| 3.1i | Pizza meio a meio: dois sabores que já estão no cardápio, num item só, com a regra de preço que a loja usa (ADR-093) | — | — | nenhum | — |\n');
troca(M2, '**Estado:** 9 critérios contam;', '**Estado:** 10 critérios contam;');
troca(M2, '5 com teste; 2 exercidos,', '9 com teste, 3 deles em parte; 2 exercidos,');
troca(M2, 'a 3.1f, a 3.1g, a 3.1h e a 3.2d não têm nada (ADR-090). O marco não fecha.', 'a 3.1f, a 3.1g e a 3.1h não têm tela; a 3.2d não foi exercida; a 3.1i não tem nada (ADR-093). O marco não fecha.');

// o que a rodada torna falso
const FOTO = 'docs/propostas/o-cardapio-por-foto.md';
const f0 = ler(FOTO);
const i0 = f0.indexOf('- **Corrigir um produto — decidido na ADR-090');
const i1 = f0.indexOf('- **Criar em lote.**');
if (i0 < 0 || i1 < i0) throw new Error('a proposta da foto mudou');
troca(FOTO, f0.slice(i0, i1), `- **Corrigir um produto — feito na E-12 (ADR-093).** O preço lido errado, *38* virando *83*, corrige-se no rascunho ou no
  cardápio. A conferência continua **antes** de criar, porque conferir uma lista custa menos do que abrir quarenta
  produtos.
`);
troca(FOTO, '- **O meio a meio.** Nenhum documento o cita. O modelo soma acréscimos,', '- **O meio a meio.** O PRD o pede desde 27/12/2026 (H3.1), em rodada própria (ADR-093). Até ela, o modelo soma acréscimos,');
troca(FOTO, '| **Produto criado não se corrige**, e a rodada do cardápio muda isso | ADR-090 |', '| **Produto criado se corrige**, no cardápio e fora dele | ADR-093 |');
const PF = 'docs/front/premissas-do-front.md';
troca(PF, '— cada um com gatilho no `dividas.md` | a rota de cada um |', '— estes dois com gatilho no `dividas.md` | a tela da edição, e a rota de remover e de reordenar |');
troca(PF, '**Editar** produto, remover grupo ou opção, renomear e reordenar seção não têm tela', '**Editar** produto, grupo e opção e renomear seção têm rota desde a E-12 (ADR-093), e não têm tela; remover grupo ou opção e reordenar seção não têm rota nem tela');

// ── o razão ─────────────────────────────────────────────────────────────────────────────────────
const D = 'docs/dividas.md';
const sec = saida[AD + N93].split('## Gatilho escrito')[1].trim().split(/\n\s*\n/).map((x) => x.replace(/\s*\n\s*/g, ' ').trim());
if (sec.length !== 1) throw new Error('gatilhos da 093: ' + sec.length);
if (ler(D).split('\n').some((l) => /^\| 15[5-9] \| /.test(l))) throw new Error('já há linha 155 ou adiante');
const linha = (n) => linhaDe(D, String(n));
const l155 = `| 155 | ADR-093, seção "Gatilho escrito" | *"${sec[0]}"* | nada no repositório registra uma correção perdida. **Sem comando:** a condição é do mundo, e o repositório não tem onde a registrar; relido em ${data}, na E-12. | a versão no corpo da correção, e a recusa de quem salvou sobre uma mais nova |`;
troca(D, linha(154) + '\n', linha(154) + '\n' + l155 + '\n');
// a 106 está paga: sai de "Disparou e não produziu nada" e vai a "Sim"
const l106 = linha(106);
const c106 = l106.split(' | ');
if (c106.length !== 5) throw new Error('a 106 tem ' + c106.length + ' colunas');
troca(D, l106 + '\n', '');
const l24 = linha(24);
troca(D, l24 + '\n', l24 + '\n' + [c106[0], c106[1], c106[2],
  'o Rafael pediu em 13/12/2026, andando as telas (ADR-090), e a E-12 deu a rota ao grupo e à opção. **Reverifica com:** `grep -rn "@PutMapping" backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/api/controller/CorrecaoDoCardapioController.java` — medido em ' + data + ', na E-12: quatro linhas',
  'a E-12: ADR-093, e a emenda da ADR-077 |'].join(' | ') + '\n');
troca(D, linha(58), linha(58).replace('| o mesmo da 57 |', '| o mesmo da 57. **O `renomear` ganhou rota na E-12** (ADR-093), sem esperar a tela; `ativar` e `desativar` continuam sem. **Reverifica com:** `grep -c "categorias/{categoriaId}" backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/api/controller/CorrecaoDoCardapioController.java` — medido em ' + data + ', na E-12: `1` |').replace('| as três rotas, sem evento |', '| as duas rotas que faltam, sem evento |'));
if (!linha(58).includes('duas rotas que faltam') || !linha(58).includes('ganhou rota na E-12')) throw new Error('a 58 não casou');
for (const n of [58, 106, 155]) if ((linha(n).match(/\|/g) || []).length !== 6) throw new Error('pipe na linha ' + n);
const uma = (re, rotulo) => {
  const m = ler(D).match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length}`);
  return ler(D).match(re);
};
troca(D, uma(/\. Este arquivo é/, 'a linha 3')[0], ', e na E-12, sobre `' + commit + '` mais a ADR-093 e as emendas de ' + data + ' às ADRs 011, 064, 077 e 086. Este arquivo é');
troca(D, uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a conta')[0], 'A conta, em ' + data + ', na E-12:');
const soma = (re, n, rotulo) => {
  const m = uma(re, rotulo);
  troca(D, m[0], m[0].replace(m[1], String(Number(m[1]) + n)));
  return Number(m[1]);
};
const r = soma(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 1, 'o recorte');
const v = soma(/\| \*\*= linhas da tabela vindas do recorte estreito\*\* \| \*\*(\d+)\*\* \|/, 1, 'as vindas');
const c = soma(/\| \*\*= linhas da tabela que contam\*\* \| \*\*(\d+)\*\* \|/, 1, 'as que contam');
troca(D, uma(/\*\*A tabela tem 154 linhas numeradas:\*\* as (\d+) que contam/, 'as numeradas')[0], '**A tabela tem 155 linhas numeradas:** as ' + (c + 1) + ' que contam');

grava();
console.log(`ok, docs: ${Object.keys(saida).length} arquivos, ${trocas} trocas; recorte ${r} → ${r + 1}; vindas ${v} → ${v + 1}; contam ${c} → ${c + 1}; numeradas 154 → 155`);
