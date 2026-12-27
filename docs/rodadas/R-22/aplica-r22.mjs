// R-22 v2 — roda da raiz do repositório: node r22/aplica-r22.mjs DD/MM/AAAA <commit-de-partida>
// Copia as três propostas e as duas ADRs, e troca o que as contradiz. Cada troca casa uma vez só.
// Nada é escrito antes de todas casarem.
import fs from 'node:fs';
const [data, commit] = process.argv.slice(2);
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida, de `git rev-parse --short HEAD`');
const AD = 'docs/architecture/decisions/';
const PR = 'docs/propostas/';
const novos = {
  'os-agentes-de-terceiros-e-o-canal.md': PR, 'o-cardapio-por-foto.md': PR, 'pronto-para-vender.md': PR,
  'ADR-090-o-que-se-cadastra-se-corrige.md': AD, 'ADR-091-vende-se-completo.md': AD,
};
const saida = {};
for (const [nome, pasta] of Object.entries(novos)) {
  if (fs.existsSync(pasta + nome)) throw new Error('já existe: ' + pasta + nome);
  const t = fs.readFileSync('r22/textos/' + nome, 'utf8').split('<<DATA>>').join(data);
  if (t.includes('<<')) throw new Error('marca sem trocar em ' + nome);
  saida[pasta + nome] = t;
}
const ler = (p) => {
  if (!(p in saida)) saida[p] = fs.readFileSync(p, 'utf8');
  if (saida[p].includes('\r\n')) throw new Error('CRLF em ' + p);
  return saida[p];
};
let trocas = 0;
const troca = (p, a, b) => {
  const n = ler(p).split(a).length - 1;
  if (n !== 1) throw new Error(`${p}: casou ${n} — ${a.slice(0, 70)}`);
  saida[p] = saida[p].replace(a, () => b);
  trocas += 1;
};
const fim = (p, texto) => { saida[p] = ler(p).replace(/\n*$/, '\n') + '\n' + texto; trocas += 1; };

// ── as decisões: o índice e a emenda da 077 ─────────────────────────────────────────────────────
const IDX = AD + 'README.md';
const l089 = ler(IDX).split('\n').filter((l) => l.startsWith('| 089 | '));
if (l089.length !== 1) throw new Error('linha 089 do índice: ' + l089.length);
troca(IDX, l089[0] + '\n', l089[0] + '\n'
  + '| 090 | O que se cadastra se corrige; o que aconteceu se ajusta | ✅ aceita · **emenda a 077** |\n'
  + '| 091 | Vende-se completo: o atendente e o fiscal vêm antes da primeira venda | ✅ aceita |\n');
troca(IDX, '**emendada** (08/11/2026: o caminho de volta tem rota — ADR-078)', '**emendada** (08/11/2026: o caminho de volta tem rota — ADR-078; ' + data + ': alguém pediu para corrigir — ADR-090)');
const antes = fs.readdirSync(AD).filter((f) => /^ADR-\d{3}-.*\.md$/.test(f)).length;
if (antes !== 88) throw new Error('ADRs antes: ' + antes + ', e não 88');
troca(IDX, '**Oitenta e cinco escritas, duas sem objeto', '**Oitenta e oito escritas, duas sem objeto');

const A77 = AD + 'ADR-077-o-grupo-de-opcoes-e-a-opcao-ganham-rota-dentro-do-produto.md';
troca(A77, '**emendada em 08/11/2026**: o caminho de volta tem rota', '**emendada em 08/11/2026**: o caminho de volta tem rota · **emendada em ' + data + '**: alguém pediu para corrigir (ADR-090)');
fim(A77, `## Emenda de ${data}, R-22 — alguém pediu para corrigir

**A condição do primeiro gatilho desta ADR chegou.** O Rafael andou as telas em 13/12/2026 e pediu para
corrigir o que o comerciante cadastra — o grupo e a opção entre o resto (ADR-090). As rotas de alterar e a
regra do que uma correção pode mudar num produto publicado são da rodada do cardápio.

*"Nada se corrige nem se remove"* continua verdadeira até ela. O segundo gatilho, o de remover, não chegou:
corrigir não é remover.
`);

// ── o PRD ───────────────────────────────────────────────────────────────────────────────────────
const PRD = 'docs/PRD.md';
const minimo = '- Pedido mínimo por modalidade, sobre o valor dos itens — sem a taxa de entrega —, com zero valendo como "sem mínimo"\n';
troca(PRD, minimo, minimo + '- Corrigir o que o cadastro da loja gravou: nome, telefone, endereço, bairro, tipo de operação, modalidades, métodos de pagamento e troco — o documento e o fuso têm regra própria (ADR-090)\n');
const rasc = '- Produto rascunho não aparece para o cliente — *Entra a partir do 7a*\n';
troca(PRD, rasc, rasc + '- Corrigir nome, descrição, seção e preço de um produto já criado, no cardápio ou fora dele (ADR-090)\n'
  + '- Corrigir nome, mínimo e máximo de um grupo, e nome e acréscimo de uma opção, já criados (ADR-090)\n'
  + '- Renomear uma seção do cardápio (ADR-090)\n');
const esgot = '- Produto esgotado não é oferecido no canal nem aceito no rascunho da conversa — *Entra a partir do 7a*\n';
troca(PRD, esgot, esgot + '- Quem só pode marcar o que acabou não altera o produto nem o preço (ADR-090)\n');
const p6 = ler(PRD).split('\n').filter((l) => l.startsWith('| P6 | '));
if (p6.length !== 1) throw new Error('P6: ' + p6.length);
troca(PRD, p6[0] + '\n', p6[0] + '\n\n**Emenda de ' + data + '.** A conversa da P4 é a do cliente com a loja, mesmo quando quem escreve\npor ele é um agente pessoal. O pedido que chegar por outra porta de agente, sem passar por essa conversa,\nentra na mesma fila. A P4 é revista se essa porta trouxer mais pedidos do que a conversa\n(`docs/propostas/os-agentes-de-terceiros-e-o-canal.md`).\n');
troca(PRD, '| **9** | Atendimento assistido e escalonamento |', '| **9** | Atendimento assistido e escalonamento — **vem antes do 8** (ADR-091) |');
troca(PRD, 'que não depende de nada externo. Os números ficam como estão.\n', 'que não depende de nada externo. Os números ficam como estão.\n\n**A ordem inteira, desde ' + data + ' (ADR-091):** 1 · 2 · 3 · 7a · 4 · 5 · 6 · 7b · 9 · 8, a nota · **primeira venda** · 10 · 11.\nO pagamento online, que também é do 8, não segura a venda.\nO cardápio e a loja ganham edição antes da fatia 4 do marco 3 (ADR-090).\n');
troca(PRD, 'H4.5. O canal continua sendo a entrada de pedido do produto, como a P4 diz; a primeira entrada a\nser construída é a do painel.\n', 'H4.5. O canal continua sendo a entrada de pedido do produto, como a P4 diz; a primeira entrada a\nser construída é a do painel.\n\n**Emenda de ' + data + '.** Com a ADR-091, ao fim do marco 6 a loja opera, e ainda não se vende: a primeira\nvenda espera o atendente do 9 e a nota do 8. O título desta seção vale para a operação completa, e não para o começo da venda.\n');
const pess = ler(PRD).split('\n').filter((l) => l.startsWith('| **Dados pessoais em conversa** |'));
if (pess.length !== 1) throw new Error('§11: ' + pess.length);
troca(PRD, pess[0] + '\n', pess[0] + '\n| **O cliente passa a pedir por um agente pessoal, e não na conversa com a loja** | O canal deixa de ser onde o pedido nasce, e a P4 cai | Várias portas e uma fila só, desde a H4.5; valor sempre da cotação; a loja é nomeada por quem pede, nunca sugerida; o que vende o produto continua sendo o fechamento |\n');

// ── as tabelas dos marcos ───────────────────────────────────────────────────────────────────────
const M1 = 'docs/marcos/marco-1.md';
const M2 = 'docs/marcos/marco-2.md';
const linhaDe = (p, id) => {
  const l = ler(p).split('\n').filter((x) => x.startsWith(`| ${id} | `));
  if (l.length !== 1) throw new Error(`${p} ${id}: ${l.length}`);
  return l[0];
};
const vazia = (id, texto) => `| ${id} | ${texto} | — | — | nenhum | — |`;
troca(M1, linhaDe(M1, '1.2h') + '\n', linhaDe(M1, '1.2h') + '\n' + vazia('1.2i', 'Corrigir o que o cadastro da loja gravou: nome, telefone, endereço, bairro, tipo de operação, modalidades, métodos de pagamento e troco (ADR-090)') + '\n');
troca(M1, '**Estado:** 17 critérios contam;', '**Estado:** 18 critérios contam;');
// a única citação do PRD por linha fora das propostas: a rodada empurra a linha, e a citação vai junto
const alvo = fs.readFileSync(PRD, 'utf8').split('\n')[203];
const nova = ler(PRD).split('\n').findIndex((l) => l === alvo) + 1;
if (!alvo || nova < 204) throw new Error('PRD:204: ' + nova);
troca(M1, '`PRD.md`:204', '`PRD.md`:' + nova);
troca(M1, 'a 2.2d não tem tela. O marco não fecha.', 'a 2.2d não tem tela; a 1.2i não tem nada (ADR-090). O marco não fecha.');
troca(M2, linhaDe(M2, '3.1e') + '\n', linhaDe(M2, '3.1e') + '\n'
  + vazia('3.1f', 'Corrigir nome, descrição, seção e preço de um produto já criado, no cardápio ou fora dele (ADR-090)') + '\n'
  + vazia('3.1g', 'Corrigir nome, mínimo e máximo de um grupo, e nome e acréscimo de uma opção, já criados (ADR-090)') + '\n'
  + vazia('3.1h', 'Renomear uma seção do cardápio (ADR-090)') + '\n');
troca(M2, linhaDe(M2, '3.2c'), linhaDe(M2, '3.2c') + '\n' + vazia('3.2d', 'Quem só pode marcar o que acabou não altera o produto nem o preço (ADR-090)'));
troca(M2, '**Estado:** 5 critérios contam;', '**Estado:** 9 critérios contam;');
troca(M2, 'a 3.2b não tem tela e não foi exercida. O marco não fecha.', 'a 3.2b não tem tela e não foi exercida; a 3.1f, a 3.1g, a 3.1h e a 3.2d não têm nada (ADR-090). O marco não fecha.');

// ── a skill, o README da raiz e a proposta fiscal ───────────────────────────────────────────────
troca('.claude/skills/metodo-delivery-platform/fechar-marco.md', 'a ordem de construção é a da ADR-083;', 'a ordem de construção é a da ADR-083 e da ADR-091;');
troca('README.md', '| 2 | ✅ Cardápio com opções', '| 2 | Cardápio com opções');
troca('README.md', '**Ao fim do marco 6 existe produto completo e vendável.**', '**Ao fim do marco 6 a loja opera inteira.**');
troca('README.md', 'ampliam o alcance; 10 e 11 abrem segmentos novos.', 'ampliam o alcance; 10 e 11 abrem segmentos novos. **A primeira venda espera o\natendente do 9 e a nota do 8, nesta ordem** (ADR-091).');
const FIS = PR + 'emissao-fiscal-onde-mora-o-certificado.md';
fim(FIS, `## Emenda de ${data}, R-22 — o fiscal vem antes da primeira venda

**O Rafael decidiu em 26/12/2026** que a primeira venda espera a emissão fiscal (ADR-091). O corpo fica como está, e
três coisas mudam nele:

- **o §3-B dizia que o CNPJ e o contador chegam com o lojista que pagar.** Agora vêm antes: o portão 1 se abre
  com o piloto; o 2 continua fechado pela R3, e o 3, pela R5. As regras R3 a R6 não mudam, e a R5 é decisão do Rafael desde
  27/12/2026, até um advogado ler o art. 22 (D4). A R1 vale até o piloto;
- **o §2.2 diz que o Simples e o MEI entram em 01/01/2027.** Duas fontes secundárias, lidas em 26/12/2026, dizem que,
  na NF-e e na NFC-e, o Simples passa para **01/03/2027**, pelo Ato Conjunto RFB/CGIBS nº 7, de 11/11/2026, e que o
  MEI não informa o grupo de IBS e CBS. *A norma não foi aberta*
  ([Gerador DANFE](https://www.geradordanfe.com.br/artigos/ato-conjunto-rfb-cgibs-7-2026-simples-nacional),
  [e-Simples](https://blog.esimplesauditoria.com.br/nt-2026-005-simples-nacional-nfe-nfce/));
- **a §4 ganha uma pergunta para o contador:** a Sefaz-PE diz que, na entrega em domicílio, a NFC-e identifica o
  destinatário por CPF, CNPJ ou documento de estrangeiro, com o endereço
  ([perguntas e respostas](https://www.sefaz.pe.gov.br/Legislacao/Tributaria/Documents/Legislacao/Informativos%20Fiscais/NFC-e%20-%20NOTA%20FISCAL%20CONSUMIDOR%20ELETR%C3%94NICA.pdf),
  itens 1.4 e 2.5). **Vale para todo pedido entregue, de qualquer valor?** O pedido não guarda esse dado.

O plano está em \`docs/propostas/pronto-para-vender.md\`, §5.
`);

// ── o razão ─────────────────────────────────────────────────────────────────────────────────────
const D = 'docs/dividas.md';
const gatilhos = (p) => {
  const sec = saida[p].split('## Gatilho escrito')[1];
  if (sec === undefined) throw new Error('sem seção de gatilhos: ' + p);
  return sec.split('\n## ')[0].trim().split(/\n\s*\n/).map((x) => x.replace(/\s*\n\s*/g, ' ').trim());
};
const q = (g) => '*"' + g.replace(/\*"([^"]*)"\*/g, '"$1"') + '"*';
const ga = gatilhos(PR + 'os-agentes-de-terceiros-e-o-canal.md');
const gf = gatilhos(PR + 'o-cardapio-por-foto.md');
const gp = gatilhos(PR + 'pronto-para-vender.md');
const g90 = gatilhos(AD + 'ADR-090-o-que-se-cadastra-se-corrige.md');
if ([ga.length, gf.length, gp.length, g90.length].join() !== '3,1,4,1') throw new Error('gatilhos: ' + [ga.length, gf.length, gp.length, g90.length]);
const fp = (n) => '`docs/propostas/' + n + '`, seção "Gatilho escrito"';
const mundo = '**Sem comando:** a condição é do mundo, e o repositório não tem onde a registrar; relido em ' + data + ', na R-22.';
const L = [
  [fp('os-agentes-de-terceiros-e-o-canal.md'), ga[0], 'a leitura do cardápio para o canal não tem rota. **Reverifica com:** `grep -rn \'Mapping("/internal\' backend/services/catalog-service/src/main --include=*.java` — medido em ' + data + ', na R-22: só o `CotacaoController`', 'a ADR do 7a diz o que a vitrine mostra em texto, o que ela diz numa data fechada, o que o canal responde a um pedido inteiro escrito, e como o bairro acha a área'],
  [fp('os-agentes-de-terceiros-e-o-canal.md'), ga[1], 'nada no repositório registra o pedido. ' + mundo, 'uma ADR que decida o conector, ou o recuse'],
  [fp('os-agentes-de-terceiros-e-o-canal.md'), ga[2], 'nada no repositório registra uma loja assim. ' + mundo, 'uma ADR que diga se ele convive com o canal, e o que sobra do 7b e do marco 9'],
  [fp('o-cardapio-por-foto.md'), gf[0], 'nada no repositório registra o pedido. ' + mundo, 'a proposta vira ADR, ou é recusada'],
  [fp('pronto-para-vender.md'), gp[0], 'nenhuma conversa de prova e nenhum programa de medida. **Reverifica com:** `git ls-files "*.py"` — medido em ' + data + ', na R-22: vazio; `git ls-files "*.mjs"` acha', 'as conversas de prova e o programa que mede um modelo com elas'],
  [fp('pronto-para-vender.md'), gp[1], 'o modo só existe em documento. **Reverifica com:** `grep -rl "ASSISTIDO" backend --include=*.java` — medido em ' + data + ', na R-22: vazio; com `"QUALITATIVO"`, acha', 'uma ADR com o modelo escolhido pela medida, a hospedagem e a reserva'],
  [fp('pronto-para-vender.md'), gp[2], 'nenhum documento do domínio nem o PRD cita o documento do cliente, e o `order` tem só a classe de aplicação. **Reverifica com:** `grep -rn -i "cpf" docs/dominio docs/PRD.md` — medido em ' + data + ', na R-22: vazio; com `"cnpj"` em `docs/architecture/decisions`, acha', 'a decisão na ADR da fatia 4: se o pedido guarda o documento, quando ele se pede, e por quanto tempo fica'],
  [fp('pronto-para-vender.md'), gp[3], 'nada no repositório registra uma loja de piloto. ' + mundo, 'as respostas do contador e do advogado, e uma nota emitida em homologação'],
  ['ADR-090, seção "Gatilho escrito"', g90[0], 'as duas telas com senha só têm o campo mascarado, e o `identity` não troca senha. **Reverifica com:** `grep -rn "@PutMapping" backend/services/identity-service/src/main --include=*.java` — medido em ' + data + ', na R-22: vazio; no `merchant-service`, acha', 'mostrar a senha digitada, no cadastro e no login, e trocá-la com a sessão aberta'],
].map(([onde, g, mostra, fecha], i) => `| ${144 + i} | ${onde} | ${q(g)} | ${mostra} | ${fecha} |`);
for (const l of L) if ((l.match(/\|/g) || []).length !== 6) throw new Error('pipe dentro de uma célula: ' + l.slice(0, 8));
const linha = (n) => {
  const l = ler(D).split('\n').filter((x) => x.startsWith(`| ${n} | `));
  if (l.length !== 1) throw new Error(`razão, linha ${n}: ${l.length}`);
  return l[0];
};
if (ler(D).split('\n').some((l) => /^\| 1(4[4-9]|5\d) \| /.test(l))) throw new Error('já há linha 144 ou adiante');
// a 106 sai de "Não" e vai a "Disparou e não produziu nada"
const l106 = linha(106);
const c106 = l106.split(' | ');
if (c106.length !== 5) throw new Error('a 106 tem ' + c106.length + ' colunas');
troca(D, l106 + '\n', '');
const l34 = linha(34);
troca(D, l34 + '\n', l34 + '\n' + [c106[0], c106[1], c106[2],
  'o Rafael andou as telas em 13/12/2026 e pediu para corrigir o que o comerciante cadastra, grupo e opção entre o resto (ADR-090; ADR-077, emenda de ' + data + '). As rotas são da rodada do cardápio. **Reverifica com:** `grep -rn "@PutMapping" backend/services/catalog-service/src/main --include=*.java` — medido em ' + data + ', na R-22: três, a publicação e as duas de disponibilidade',
  c106[4]].join(' | ') + '\n');
const l130 = linha(130);
troca(D, l130, l130.replace(/ \|$/, '; desde a ADR-091 o primeiro se abre antes da venda, com o piloto — a linha 151 |'));
const l143 = linha(143);
troca(D, l143 + '\n', l143 + '\n' + L.join('\n') + '\n');
// o cabeçalho
const uma = (re, rotulo) => {
  const m = ler(D).match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length}`);
  return ler(D).match(re);
};
troca(D, uma(/\. Este arquivo é/, 'a linha 3')[0], ', e na R-22, sobre `' + commit + '` mais as ADRs 090 e 091, a emenda de ' + data + ' à ADR-077 e três propostas — os agentes de terceiros, o cardápio por foto e pronto para vender. Este arquivo é');
troca(D, uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a conta')[0], 'A conta, em ' + data + ', na R-22:');
const soma = (re, n, rotulo) => {
  const m = uma(re, rotulo);
  troca(D, m[0], m[0].replace(m[1], String(Number(m[1]) + n)));
  return Number(m[1]);
};
const r = soma(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 5, 'o recorte');
const v = soma(/\| \*\*= linhas da tabela vindas do recorte estreito\*\* \| \*\*(\d+)\*\* \|/, 4, 'as vindas');
const c = soma(/\| \*\*= linhas da tabela que contam\*\* \| \*\*(\d+)\*\* \|/, 9, 'as que contam');
troca(D, 'e, na T-1, a ADR-089, *"Nenhum."*) | −16 |', 'e, na T-1, a ADR-089, *"Nenhum."*; e, na R-22, a ADR-091, *"Nenhum."*) | −17 |');
troca(D, 'a proposta do lançamento, dos vales, do número e da exportação — linha 142) | **+48** |', 'a proposta do lançamento, dos vales, do número e da exportação — linha 142; e, na R-22, a proposta dos agentes de terceiros — linhas 145 e 146 —, e a pronto para vender — linhas 149 a 151) | **+53** |');
troca(D, uma(/\*\*A tabela tem 143 linhas numeradas:\*\* as (\d+) que contam/, 'as numeradas')[0], '**A tabela tem 152 linhas numeradas:** as ' + (c + 9) + ' que contam');

for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
console.log(`ok: ${Object.keys(saida).length} arquivos, ${trocas} trocas; recorte ${r} → ${r + 5}; vindas ${v} → ${v + 4}; contam ${c} → ${c + 9}; numeradas 143 → 152`);
