// R-29 v1 — roda da raiz do repositório, uma vez:
//   node r29/aplica-r29.mjs DD/MM/AAAA <commit-de-partida>
// Cada troca casa uma vez só, e nada é escrito antes de todas casarem.
import fs from 'node:fs';
const [data, commit] = process.argv.slice(2);
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida');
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
const AD = 'docs/architecture/decisions/';
const IDX = AD + 'README.md';
const PRD = 'docs/PRD.md';
const D = 'docs/dividas.md';
const acha = (n) => {
  const f = fs.readdirSync(AD).filter((x) => x.startsWith(`ADR-${n}-`));
  if (f.length !== 1) throw new Error(`ADR-${n}: ${f.length} arquivos`);
  return AD + f[0];
};
const linhaDe = (p, c) => {
  const l = ler(p).split('\n').filter((x) => x.startsWith(`| ${c} | `));
  if (l.length !== 1) throw new Error(`${p}, ${c}: ${l.length}`);
  return l[0];
};
const nova = (nome) => {
  const de = `r29/${nome}`;
  const p = AD + nome;
  if (fs.existsSync(p)) throw new Error('já existe: ' + p);
  const t = fs.readFileSync(de, 'utf8').replaceAll('{{DATA}}', data);
  if (t.includes('\r\n')) throw new Error('CRLF em ' + de);
  saida[p] = t;
  trocas += 1;
  return p;
};
const emenda = (n, titulo, corpo) => {
  const p = acha(n);
  const linhas = ler(p).split('\n');
  const i = linhas.findIndex((x) => /^(- )?\*\*Status:\*\* /.test(x));
  if (i < 0) throw new Error('Status da ' + n);
  let f = i;
  while (linhas[f + 1] !== '' && !/^(- )?\*\*/.test(linhas[f + 1])) f += 1;
  linhas[f] += ' · **emendada em ' + data + '**: ' + titulo + ' (R-29)';
  saida[p] = linhas.join('\n').replace(/\n*$/, '\n') + '\n## Emenda de ' + data + ', R-29 — ' + titulo + '\n\n' + corpo;
  trocas += 2;
  troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${titulo} — R-29) |`));
};

// ── a ADR, e as emendas ─────────────────────────────────────────────────────────────────────────
const antes = fs.readdirSync(AD).filter((f) => /^ADR-\d{3}-.*\.md$/.test(f)).length;
if (antes !== 97) throw new Error('arquivos de ADR antes: ' + antes + ', e não 97: a R-28 vem antes desta');
const A99 = nova('ADR-099-a-maquininha-em-duas-etapas.md');
const l98 = linhaDe(IDX, '098');
troca(IDX, l98, l98 + '\n| 099 | A maquininha em duas etapas: registrada à mão, e depois ligada ao sistema | ✅ aceita · **emenda a 009, a 086, a 091, a 095 e a 098** |');
troca(IDX, '**Noventa e cinco escritas, duas sem objeto', '**Noventa e seis escritas, duas sem objeto');
emenda('009', 'o cartão vira débito, crédito e vale', `**A árvore diz \`CARTAO\` no método declarado e no liquidado, e passam a ser três** (ADR-099): \`DEBITO\`, \`CREDITO\` e \`VALE\`. A
\`referenciaExterna\` continua recebendo o número do comprovante, que à mão é opcional.

**O resto não muda:** os dois métodos continuam separados, e podem diferir. Declarar débito e pagar no crédito pode acontecer, e nenhuma validação
exige que coincidam.
`);
emenda('086', 'o cartão vira débito, crédito e vale antes da fatia 4', `Na rodada de antes da fatia 4, a mesma do consumo no local, o \`CARTAO\` vira \`DEBITO\`, \`CREDITO\` e \`VALE\` (ADR-099): no \`merchant\`, no
contrato dele, nas telas de cadastro e de configurar e, por migration, nas lojas gravadas. **O \`Pedido\` da fatia 4 já nasce com as formas novas.**
*Decisão do Rafael, de 02/01/2027.*

**A fatia 4 decide também** o que se declara quando o cliente só diz "cartão".
`);
emenda('091', 'a maquininha ligada entra no marco 8, e não segura a venda', `O marco 8 ganha a maquininha ligada ao sistema (ADR-099), ao lado do pagamento online e da nota. **Como o pagamento online, ela não
segura a primeira venda.** O dinheiro cai na conta do lojista, como nas outras duas formas.

Também como ele, não tem lugar marcado na ordem.

**A loja do piloto é do Simples Nacional ou MEI.** *Decisão do Rafael, de 02/01/2027.* Em Pernambuco, pela leitura de quem escreveu a ADR-099, a
que não é precisaria do pagamento ligado à nota para receber no balcão, na mesa ou na retirada, e aí a maquininha ligada seguraria a venda. O
contador confirma a dispensa, com as perguntas que a proposta fiscal lista, quando a loja do piloto aceitar (linha 151 do razão).
`);
emenda('095', 'o botão do cartão são três', `A Decisão 1 dá como exemplo *"Dinheiro, Cartão, Pix"*. Com a ADR-099, são Dinheiro, Débito, Crédito, Vale e Pix, e a loja mostra só os que
aceita. Registrado à mão, o toque encerra, como está escrito; na conta da mesa, registra a parte (ADR-096). **Com a maquininha ligada, no marco 8, o toque nas três manda o valor, e quem
encerra é o aviso de aprovado.**
`);
emenda('098', 'a maquininha ligada ganha marco', `A Decisão 1 lista as integrações próprias que já têm marco. **A maquininha ligada ao sistema entra na lista, no marco 8** (ADR-099). Segue a regra 1 e o
documento dela, como as outras.
`);

// ── o PRD ───────────────────────────────────────────────────────────────────────────────────────
troca(PRD, '- Métodos presenciais: dinheiro, cartão na maquininha, Pix na entrega\n', '- Métodos presenciais: dinheiro; débito, crédito e vale na maquininha; Pix na entrega\n');
troca(PRD, '*Para o pedido de entrega, entra a partir do marco 6* (ADR-095).\n', '*Para o pedido de entrega, entra a partir do marco 6* (ADR-095). Com a maquininha ligada, vale a H5.6.\n');
troca(PRD, '### E6 — Entregadores e despacho\n', `**H5.5** Como atendente, quero registrar o que passou na maquininha sem misturar débito, crédito e vale.
- Débito, crédito e vale são três formas de pagamento, e a loja mostra só as que aceita em cada modalidade (ADR-099)
  - *Verificável:* QUANDO o atendente toca em uma das três, O SISTEMA DEVE registrar o valor como recebido pela loja, e não pelo entregador, e encerrar o pedido como a H5.1 manda, ou registrar a parte da conta da mesa (H5.4).
- O número do comprovante pode ser anotado, e nunca é obrigatório
  - *Verificável:* QUANDO o atendente não o informa, O SISTEMA DEVE encerrar assim mesmo; e NUNCA DEVE pedir nem guardar número de cartão.
- A soma do dia sai separada por forma, para comparar com o extrato da maquininha — *Entra a partir do marco 6*, com o alcance da H7.3

**H5.6** Como atendente, quero que o valor do pedido apareça sozinho na maquininha.
- A loja liga a maquininha dela, e o dinheiro cai na conta dela no provedor (ADR-099)
  - *Verificável:* QUANDO o atendente toca em débito, crédito ou vale com a maquininha ligada, O SISTEMA DEVE enviar o valor devido, e SÓ DEVE registrar e encerrar quando o provedor avisar que foi aprovado.
- Recusado, cancelado ou sem resposta não é pago
  - *Verificável:* QUANDO o provedor recusa, a cobrança expira ou a resposta não chega, O SISTEMA DEVE deixar o pedido aberto, com o motivo à vista, e DEVE oferecer tentar de novo, trocar a forma e registrar à mão.
- O mesmo pagamento não conta duas vezes
  - *Verificável:* QUANDO o aviso chega depois do registro à mão da mesma operação, O SISTEMA DEVE juntá-lo ao que já existe; e, QUANDO o pedido foi pago de outra forma ou em outra operação, DEVE registrar as duas entradas e a devolução devida (ADR-030).
- A loja que não liga a maquininha continua pela H5.5
- *Entra a partir do marco 8* (ADR-099)

### E6 — Entregadores e despacho
`);
troca(PRD, 'fechar a conta da mesa | H5.1, H5.2, H5.3, H5.4 |', 'fechar a conta da mesa | H5.1, H5.2, H5.3, H5.4, H5.5 |');
troca(PRD, '| **8** | Pagamento online e emissão fiscal | Cobrar antecipado e emitir documento | H10.1 |', '| **8** | Pagamento online, maquininha ligada e emissão fiscal | Cobrar antecipado, receber na maquininha sem digitar o valor e emitir documento | H5.6, H10.1 |');
troca(PRD, 'O pagamento online, que também é do 8, não segura a venda.\n', 'O pagamento online, que também é do 8, não segura a venda, nem a maquininha ligada (ADR-099).\n');
troca('README.md', '| 8 | Pagamento online e emissão fiscal | Cobrar antecipado e emitir documento |', '| 8 | Pagamento online, maquininha ligada e emissão fiscal | Cobrar antecipado, receber na maquininha sem digitar o valor e emitir documento |');

// ── o domínio ───────────────────────────────────────────────────────────────────────────────────
troca('docs/dominio/pedido.md', '- **O toque errado ao encerrar** (ADR-095).', `- **\`DEBITO\`, \`CREDITO\` e \`VALE\` no lugar do \`CARTAO\`** (ADR-099). A árvore da \`Liquidacao\` e o método
  declarado ainda dizem \`CARTAO\`. A fatia 4 os escreve aqui, e decide o que se declara quando o
  cliente só diz "cartão".
- **O toque errado ao encerrar** (ADR-095).`);
troca('docs/dominio/estabelecimento.md', '**Não existe campo `modalidadesAceitas`.**', `**O \`CARTAO\` vai virar três: \`DEBITO\`, \`CREDITO\` e \`VALE\`** (ADR-099). Está decidido e sem código, e entra na mesma
rodada do consumo no local. A loja que aceita \`CARTAO\` passa a aceitar débito e crédito.

**Não existe campo \`modalidadesAceitas\`.**`);
troca('docs/dominio/liquidacao.md', '- **Formato do extrato exportável** (H7.2). É apresentação.', `- **A soma do cartão por forma.** O \`LC\` e o \`GC\` da §4.1 citam \`CARTAO\`, que vira \`DEBITO\`, \`CREDITO\` e
  \`VALE\` (ADR-099). O \`LC\` se divide em três, e o \`GC\` soma a gorjeta dos três e a do Pix, para o saldo
  do entregador não mudar. A rodada do marco 6 escreve isso.
- **Formato do extrato exportável** (H7.2). É apresentação.`);
troca('docs/dominio/pagamento.md', 'Cresce no marco 8 — cartão e cobrança antecipada', 'Cresce no marco 8 — cartão, cobrança antecipada e a maquininha ligada (ADR-099)');
troca('docs/dominio/pagamento.md', '- **Emissão fiscal** (H10.1, marco 8).', `- **A maquininha ligada** (H5.6, ADR-099). O dinheiro dela passa pelo provedor e é pago na porta ou no
  balcão, e a tabela da §5 não tem essa coluna. A rodada do marco 8 a escreve, com a cobrança e o aviso.
- **Emissão fiscal** (H10.1, marco 8).`);

// ── a proposta dos vales ────────────────────────────────────────────────────────────────────────
const PV = 'docs/propostas/o-lancamento-os-vales-o-numero-e-a-exportacao.md';
troca(PV, '## 3. Os vales entre os métodos declarados\n', `## 3. Os vales entre os métodos declarados

> **Decidida em 02/01/2027 (ADR-099).** O Rafael escolheu a **B**, um vale só, e dividiu o cartão em débito e crédito. O que segue é como a
> questão estava, e o candidato dela era a **A**. As outras duas questões do gatilho continuam abertas.
`);
// ── a proposta fiscal e o plano de venda ────────────────────────────────────────────────────────
const PF = 'docs/propostas/emissao-fiscal-onde-mora-o-certificado.md';
const fimPF = 'O plano está em `docs/propostas/pronto-para-vender.md`, §5.\n';
if (!ler(PF).endsWith(fimPF)) throw new Error('o fim da proposta fiscal mudou');
troca(PF, fimPF, fimPF + `
## Emenda de ${data}, R-29 — o pagamento eletrônico ligado à nota

**A §4 ganha outra pergunta para o contador.** A Sefaz-PE diz que o comprovante do cartão, *"ou outro instrumento de pagamento
eletrônico"*, tem de estar ligado à emissão da NFC-e, e dispensa o Simples e o MEI (o mesmo documento da emenda anterior, item 1.6).
**A dispensa vale para a loja do piloto, no estado dela? E o Pix entra em "outro instrumento"?** A ADR-099 diz o que depende disso.
`);
const PP = 'docs/propostas/pronto-para-vender.md';
troca(PP, '| a loja do piloto e o contador dela |', '| a loja do piloto, do Simples ou MEI (ADR-091, emenda da R-29), e o contador dela |');
troca(PP, 'o pagamento online do marco 8, que não segura a venda (ADR-091).', 'o pagamento online e a maquininha ligada, do marco 8, que não seguram a venda (ADRs 091 e 099).');

// ── o razão ─────────────────────────────────────────────────────────────────────────────────────
const g = saida[A99].split('## Gatilho escrito')[1].trim().split(/\n\s*\n/).map((x) => x.replace(/\s*\n\s*/g, ' ').trim());
if (g.length !== 1) throw new Error('gatilhos: ' + g.length);
if (ler(D).split('\n').some((l) => /^\| 1(6[6-9]|7\d) \| /.test(l))) throw new Error('já há linha 166 ou adiante');
troca(D, 'e nenhuma das três questões tem decisão.', 'e das três questões só a dos vales e do cartão tem decisão (ADR-099).');
troca(D, 'as três decisões na ADR da fatia 4 — o lançamento idempotente, os vales e o cartão, e o dia do número —, ou a recusa escrita de cada uma', 'as decisões que faltam, na ADR da fatia 4 — o lançamento idempotente, o dia do número e o que se declara quando o cliente só diz "cartão" (ADR-099) —, ou a recusa escrita de cada uma');
const l166 = `| 166 | ADR-099, seção "Gatilho escrito" | *"${g[0]}"* | o \`payment\` tem só a classe de aplicação. **Reverifica com:** \`find backend/services/payment-service/src/main -name "*.java"\` — medido em ${data}, na R-29: um arquivo, a \`*Application\` | o provedor escolhido, a resposta do contador, e as quatro questões respondidas |`;
if ((l166.match(/\|/g) || []).length !== 6) throw new Error('pipe dentro de uma célula');
const l165 = linhaDe(D, '165');
troca(D, l165 + '\n', l165 + '\n' + l166 + '\n');
const uma = (re, rotulo) => {
  const m = ler(D).match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length}`);
  return ler(D).match(re);
};
troca(D, uma(/\. Este arquivo é/, 'a linha 3')[0], ', e na R-29, sobre `' + commit + '` mais a ADR-099 e as emendas de ' + data + ' às ADRs 009, 086, 091, 095 e 098. Este arquivo é');
troca(D, uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a conta')[0], 'A conta, em ' + data + ', na R-29:');
const soma = (re, n, rotulo) => {
  const m = uma(re, rotulo);
  troca(D, m[0], m[0].replace(m[1], String(Number(m[1]) + n)));
  return Number(m[1]);
};
const r = soma(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 1, 'o recorte');
const v = soma(/\| \*\*= linhas da tabela vindas do recorte estreito\*\* \| \*\*(\d+)\*\* \|/, 1, 'as vindas');
const c = soma(/\| \*\*= linhas da tabela que contam\*\* \| \*\*(\d+)\*\* \|/, 1, 'as que contam');
troca(D, uma(/\*\*A tabela tem 165 linhas numeradas:\*\* as (\d+) que contam/, 'as numeradas')[0], '**A tabela tem 166 linhas numeradas:** as ' + (c + 1) + ' que contam');

for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
console.log(`ok: ${Object.keys(saida).length} arquivos, ${trocas} trocas; recorte ${r} → ${r + 1}; vindas ${v} → ${v + 1}; contam ${c} → ${c + 1}; numeradas 165 → 166`);
