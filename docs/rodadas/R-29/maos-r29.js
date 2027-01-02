// Emendas de mão da R-29: achados do revisor, as fontes reabertas e as quatro respostas do Rafael, de 02/01/2027.
// node r29/maos-r29.js — antes do aplica-r29.mjs. Cada trecho casa uma vez, e nada se grava antes de todos casarem.
const fs = require('node:fs');
const A = 'r29/ADR-099-a-maquininha-em-duas-etapas.md';
const S = 'r29/aplica-r29.mjs';
const P = 'r29/APLICAR-r29-v1-a-maquininha-em-duas-etapas.md';
const T = [
  // ── a ADR ──
  [A, '- **Relacionada:** ADR-009 (o declarado e o liquidado — emendada por esta), ADR-091', '- **Relacionada:** ADR-009 (o declarado e o liquidado — emendada por esta), ADR-086 (as fatias do marco 3 — emendada), ADR-091'],
  [A, `**Nenhum marco tratava da maquininha.** O PRD a cita como método presencial (H5.1), e o domínio tem um valor só, \`CARTAO\`. A R-28 a tirou da lista de
integrações da ADR-098, porque não tinha marco.`, `**Nenhum marco tratava da maquininha ligada ao sistema.** O registro à mão já era do marco 4 (H5.1; ADR-091, emenda de 28/12/2026), com um valor
só, \`CARTAO\`. A R-28 a tirou da lista de integrações da ADR-098, porque a ligação não tinha marco.`],
  [A, '| Como se sabe o resultado | aviso do provedor; *só se leu em página de terceiro* | aviso', '| Como se sabe o resultado | aviso `order.processed`, e outros para recusada, cancelada e expirada ([notificações](https://www.mercadopago.com.br/developers/pt/docs/mp-point/notifications)) | aviso'],
  [A, `**Não se achou, nas páginas lidas,** o custo de integrar, nem se o aviso traz a bandeira, o débito ou crédito e o código de autorização.`,
    `**O que o aviso traz:** no exemplo do Mercado Pago, débito ou crédito e a bandeira (\`debit_card\`, \`debvisa\`). Na Stone, a página lida não diz.
**Não se achou, nas páginas lidas,** o custo de integrar, nem o código de autorização no aviso.`],
  [A, '*As três primeiras são do Rafael, de 02/01/2027, escolhidas entre opções. O detalhe de cada uma, e a 4, são da rodada.*',
    `*As três primeiras são do Rafael, de 02/01/2027, escolhidas entre opções. São dele também o vale único, a loja do piloto, o momento da troca e o aviso
que chega depois do registro à mão. O resto do detalhe é da rodada.*`],
  [A, `**No marco 8**, a loja pode ligar a maquininha dela, ao lado da nota. **Não segura a primeira venda** (ADR-091), e quem não ligar continua à mão.`,
    `**No marco 8**, a loja pode ligar a maquininha dela, ao lado da nota, e quem não ligar continua à mão. **Não segura a primeira venda** (ADR-091),
porque **a loja do piloto é do Simples Nacional ou MEI**: as Consequências dizem por quê.`],
  [A, `Isto responde à segunda das três questões da proposta \`o-lancamento-os-vales-o-numero-e-a-exportacao.md\`, §3. Entra no \`merchant\` na rodada de
antes da fatia 4, com o consumo no local (ADR-096), e a loja que hoje aceita \`CARTAO\` passa a aceitar débito e crédito.`,
    `Isto responde à segunda das três questões da proposta \`o-lancamento-os-vales-o-numero-e-a-exportacao.md\`, §3. Entra na rodada de antes da fatia 4,
com o consumo no local (ADR-096): no \`merchant\`, no contrato dele e nas telas de cadastro e de configurar. Por migration, a loja que hoje aceita
\`CARTAO\` passa a aceitar débito e crédito.`],
  [A, `- **registrado à mão e avisado depois**, o pagamento conta uma vez só;`,
    `- **registrado à mão e avisado depois**, a mesma operação conta uma vez só. Se o pedido foi pago de outra forma, ou o cartão passou de novo, são dois
  pagamentos: registram-se os dois, e a devolução devida ao cliente, como no Pix (ADR-030; \`pagamento.md\`, \`LIQUIDACAO_DUPLICADA\`);`],
  [A, '**A nota pode pedir a maquininha ligada, e isso limita que loja se atende antes dela.** Em Pernambuco, a emissão do comprovante do cartão tem de estar',
    '**A nota pode pedir a maquininha ligada, e isso limita que loja se atende antes dela.** Em Pernambuco, a emissão do comprovante do cartão, *"ou outro\ninstrumento de pagamento eletrônico"*, tem de estar'],
  [A, '**Uma loja do Simples pode usar o registro à mão. A que não é do Simples, e vende no balcão ou na mesa, precisa da maquininha ligada para emitir\na nota.**',
    '**Uma loja do Simples pode usar o registro à mão. A que não é do Simples, e recebe no balcão, na mesa ou na retirada (item 2.6), precisa da maquininha\nligada para emitir a nota.**'],
  [A, 'a capa do documento e a tabela de alterações dele não batem na data, e cada estado tem\na sua regra.*',
    'a capa do documento diz 10/08/2026, e a tabela de alterações dele para em 23/02/2026. Cada estado tem\na sua regra, e "outro instrumento" pode alcançar o Pix.*'],
  [A, '**Guardar a taxa e o prazo de cada maquininha.**', `**Dois vales, refeição e alimentação.** Era o candidato da proposta dos vales, e separaria os dois no fechamento. **Não escolhida pelo Rafael:** é mais um
botão no balcão.

**Guardar a taxa e o prazo de cada maquininha.**`],
  [A, '- **o Pix passado na maquininha**, e não pelo nosso QR: é a linha 159 do razão, no marco 4;',
    '- **o Pix passado na maquininha**, e não pelo nosso QR: é vizinho da pergunta da linha 159 do razão, o toque em Pix sem cobrança criada, e a rodada do\n  marco 4 responde as duas;'],
  [A, '- **devolver pela maquininha por ordem do sistema:** hoje a loja devolve nela e o sistema registra, como `FORA_DO_SISTEMA` (ADR-030).',
    '- **devolver pela maquininha por ordem do sistema:** no marco 4, a loja devolve nela e o sistema registra, como `FORA_DO_SISTEMA` (ADR-030);\n- **como se reconhece que o aviso e o registro à mão são a mesma operação.**'],
  [A, `do piloto, leva ao contador a pergunta da nota no estado dessa loja, e responde às três últimas questões da lista acima.`,
    `do piloto, confere a resposta do contador sobre a nota no estado dessa loja, e responde às quatro últimas questões da lista acima.`],
  // ── o script ──
  [S, '**emenda a 009, a 091, a 095 e a 098**', '**emenda a 009, a 086, a 091, a 095 e a 098**'],
  [S, 'Declarar débito e pagar no crédito é o caso normal.\n`);', `Declarar débito e pagar no crédito pode acontecer, e nenhuma validação
exige que coincidam.
\`);
emenda('086', 'o cartão vira débito, crédito e vale antes da fatia 4', \`Na rodada de antes da fatia 4, a mesma do consumo no local, o \\\`CARTAO\\\` vira \\\`DEBITO\\\`, \\\`CREDITO\\\` e \\\`VALE\\\` (ADR-099): no \\\`merchant\\\`, no
contrato dele, nas telas de cadastro e de configurar e, por migration, nas lojas gravadas. **O \\\`Pedido\\\` da fatia 4 já nasce com as formas novas.**
*Decisão do Rafael, de 02/01/2027.*

**A fatia 4 decide também** o que se declara quando o cliente só diz "cartão".
\`);`],
  [S, `**O cuidado é com a loja do piloto:** em Pernambuco, a que não é do Simples e vende no balcão ou na mesa precisa do pagamento ligado à nota.
A pergunta vai ao contador junto das outras três (linha 151 do razão).`,
    `Também como ele, não tem lugar marcado na ordem.

**A loja do piloto é do Simples Nacional ou MEI.** *Decisão do Rafael, de 02/01/2027.* Em Pernambuco, pela leitura de quem escreveu a ADR-099, a
que não é precisaria do pagamento ligado à nota para receber no balcão, na mesa ou na retirada, e aí a maquininha ligada seguraria a venda. O
contador confirma a dispensa, com as perguntas que a proposta fiscal lista, quando a loja do piloto aceitar (linha 151 do razão).`],
  [S, `emenda('098', 'a maquininha ganha marco'`, `emenda('098', 'a maquininha ligada ganha marco'`],
  [S, '**A maquininha entra na lista, no marco 8** (ADR-099).', '**A maquininha ligada ao sistema entra na lista, no marco 8** (ADR-099).'],
  [S, 'aceita. Registrado à mão, o toque encerra, como está escrito.', 'aceita. Registrado à mão, o toque encerra, como está escrito; na conta da mesa, registra a parte (ADR-096).'],
  [S, 'e não pelo entregador, e encerrar o pedido como a H5.1 manda.', 'e não pelo entregador, e encerrar o pedido como a H5.1 manda, ou registrar a parte da conta da mesa (H5.4).'],
  [S, 'QUANDO o aviso chega depois do registro à mão, O SISTEMA DEVE juntá-lo ao que já existe, e NÃO DEVE criar outro.',
    'QUANDO o aviso chega depois do registro à mão da mesma operação, O SISTEMA DEVE juntá-lo ao que já existe; e, QUANDO o pedido foi pago de outra forma ou em outra operação, DEVE registrar as duas entradas e a devolução devida (ADR-030).'],
  [S, `troca('README.md', '| 8 |`, `troca(PRD, 'O pagamento online, que também é do 8, não segura a venda.\\n', 'O pagamento online, que também é do 8, não segura a venda, nem a maquininha ligada (ADR-099).\\n');
troca('README.md', '| 8 |`],
  [S, `- **A soma do cartão por forma.** O \\\`LC\\\` e o \\\`GC\\\` da §4.1 somam \\\`CARTAO\\\`, que vira \\\`DEBITO\\\`, \\\`CREDITO\\\` e
  \\\`VALE\\\` (ADR-099). O saldo do entregador não muda, porque nenhum dos três está na mão dele; a rodada do
  marco 6 escreve as três somas.`, `- **A soma do cartão por forma.** O \\\`LC\\\` e o \\\`GC\\\` da §4.1 citam \\\`CARTAO\\\`, que vira \\\`DEBITO\\\`, \\\`CREDITO\\\` e
  \\\`VALE\\\` (ADR-099). O \\\`LC\\\` se divide em três, e o \\\`GC\\\` soma a gorjeta dos três e a do Pix, para o saldo
  do entregador não mudar. A rodada do marco 6 escreve isso.`],
  [S, `'Cresce no marco 8 — cartão, cobrança antecipada e a maquininha ligada (ADR-099)');`, `'Cresce no marco 8 — cartão, cobrança antecipada e a maquininha ligada (ADR-099)');
troca('docs/dominio/pagamento.md', '- **Emissão fiscal** (H10.1, marco 8).', \`- **A maquininha ligada** (H5.6, ADR-099). O dinheiro dela passa pelo provedor e é pago na porta ou no
  balcão, e a tabela da §5 não tem essa coluna. A rodada do marco 8 a escreve, com a cobrança e o aviso.
- **Emissão fiscal** (H10.1, marco 8).\`);`],
  [S, `questão estava. As outras duas questões do gatilho continuam abertas.
\`);`, `questão estava, e o candidato dela era a **A**. As outras duas questões do gatilho continuam abertas.
\`);
// ── a proposta fiscal e o plano de venda ────────────────────────────────────────────────────────
const PF = 'docs/propostas/emissao-fiscal-onde-mora-o-certificado.md';
const fimPF = 'O plano está em \`docs/propostas/pronto-para-vender.md\`, §5.\\n';
if (!ler(PF).endsWith(fimPF)) throw new Error('o fim da proposta fiscal mudou');
troca(PF, fimPF, fimPF + \`
## Emenda de \${data}, R-29 — o pagamento eletrônico ligado à nota

**A §4 ganha outra pergunta para o contador.** A Sefaz-PE diz que o comprovante do cartão, *"ou outro instrumento de pagamento
eletrônico"*, tem de estar ligado à emissão da NFC-e, e dispensa o Simples e o MEI (o mesmo documento da emenda anterior, item 1.6).
**A dispensa vale para a loja do piloto, no estado dela? E o Pix entra em "outro instrumento"?** A ADR-099 diz o que depende disso.
\`);
const PP = 'docs/propostas/pronto-para-vender.md';
troca(PP, '| a loja do piloto e o contador dela |', '| a loja do piloto, do Simples ou MEI (ADR-091, emenda da R-29), e o contador dela |');
troca(PP, 'o pagamento online do marco 8, que não segura a venda (ADR-091).', 'o pagamento online e a maquininha ligada, do marco 8, que não seguram a venda (ADRs 091 e 099).');`],
  [S, `'as duas decisões que faltam, na ADR da fatia 4 — o lançamento idempotente e o dia do número —, ou a recusa escrita de cada uma'`,
    `'as decisões que faltam, na ADR da fatia 4 — o lançamento idempotente, o dia do número e o que se declara quando o cliente só diz "cartão" (ADR-099) —, ou a recusa escrita de cada uma'`],
  [S, 'e as três questões respondidas |`', 'e as quatro questões respondidas |`'],
  [S, 'às ADRs 009, 091, 095 e 098. Este', 'às ADRs 009, 086, 091, 095 e 098. Este'],
  // ── o .md do pacote ──
  [P, 'porque nenhum marco tratava dela.', 'porque nenhum marco tratava da ligação dela com o sistema.'],
  [P, '| lida: o `MetodoPagamento`. **Esta', '| lida: o `MetodoPagamento`. **Também no contrato do `merchant` e no front** (`listasDaLoja.ts`), achado do revisor. **Esta'],
  [P, 'é `DINHEIRO`, `CARTAO` e `PIX`, só no `merchant`', 'é `DINHEIRO`, `CARTAO` e `PIX`, no `merchant`'],
  [P, ' **Não achado:** o custo, e o que o aviso traz. O aviso do Mercado Pago só se leu em página de terceiro, e a ADR diz isso', ' O aviso do Mercado Pago está na página dele de notificações, relida ao aplicar. **Não achado:** o custo, e o que o aviso da Stone traz'],
];
const s = {};
for (const [f, a, b] of T) {
  s[f] ??= fs.readFileSync(f, 'utf8');
  const n = s[f].split(a).length - 1;
  if (n !== 1) throw new Error(`${f}: casou ${n} — ${a.slice(0, 90)}`);
  s[f] = s[f].replace(a, () => b);
}
for (const f in s) fs.writeFileSync(f, s[f]);
console.log(`ok: ${Object.keys(s).length} arquivos, ${T.length} trocas`);
