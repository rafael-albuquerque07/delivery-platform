// R-27 — os consertos do pacote, antes de o script rodar: node r27/maos-r27.js
// As quatro respostas do Rafael (02/01/2027) e os consertos de texto do revisor-de-pacote.
// Cada trecho casa uma vez só, e nada é escrito antes de todos casarem.
const fs = require('node:fs');
const S = 'r27/aplica-r27.mjs';
const A = 'r27/ADR-097-as-vendas-respondem-perguntas.md';
const AP = 'r27/APLICAR-r27-v1-a-tela-vendas.md';
const saida = {};
let n = 0;
const troca = (p, a, b) => {
  saida[p] ??= fs.readFileSync(p, 'utf8');
  const c = saida[p].split(a).length - 1;
  if (c !== 1) throw new Error(`${p}: casou ${c} — ${a.slice(0, 80)}`);
  saida[p] = saida[p].replace(a, () => b);
  n += 1;
};

// ── 1 · o número dos clientes que pararam também espera o advogado
troca(A, `A tela diz quantos pediam e pararam. **A lista com nome e telefone espera o advogado**: é outro uso do dado pessoal, na mesma hipótese de
legítimo interesse que a ADR-013 já manda revisar. Pedido anonimizado não entra na conta.`,
`A tela diz quantos pediam e pararam, sem nome nem telefone. **O número e a lista esperam o advogado** (\`docs/operacao/revisao-juridica.md\`,
3.2): chegar ao número já pede medir a frequência de cada pessoa, e é um uso novo do dado pessoal, fora das duas hipóteses de legítimo
interesse da ADR-013 §2. As outras quatro perguntas não esperam. Pedido anonimizado não entra na conta, e pedido sem telefone, comum na
mesa e no balcão, também não: a tela diz isso ao lado do número.`);
troca(A, '**O marco 6 cresce em seis critérios**, e a primeira venda vem depois dele.',
  '**O marco 6 cresce em seis critérios**, e a primeira venda vem depois dele. O dos clientes que pararam só se constrói depois da resposta do\nadvogado, e não segura os outros.');
troca(A, 'ou quem está para parar de pedir, e se\nmede', 'ou quem está para parar de pedir, esta só\ncom a resposta do advogado, e se mede');
troca(S, 'O SISTEMA DEVE mostrar o número, e NÃO DEVE mostrar nome nem telefone; a lista espera a resposta do advogado (\\`docs/operacao/revisao-juridica.md\\`, 3.2).',
  'O SISTEMA DEVE mostrar o número, e NÃO DEVE mostrar nome nem telefone. *Só se constrói depois da resposta do advogado* (\\`docs/operacao/revisao-juridica.md\\`, 3.2).');
troca(S, 'E mostrar ao comerciante **a lista dos clientes que pararam de pedir**, com nome e\\ntelefone, para ele os chamar de volta, cabe na mesma hipótese, ou pede consentimento (ADR-097)?\\n\');',
  `E medir a frequência de cada cliente para dizer ao comerciante **quantos pararam de\\npedir**, e mostrar-lhe **a lista**, com nome e telefone, para ele os chamar de volta: cabem no histórico do\\ncliente, pedem hipótese própria, ou pedem consentimento (ADR-097)?\\n');
troca('docs/operacao/revisao-juridica.md', 'desliga-se o recurso e o resto do produto não é\\nafetado.\\n', 'desliga-se o recurso e o resto do produto não é\\nafetado. **Os clientes que pararam de pedir** não se constroem antes da resposta: nem o número, nem a lista.\\n');
troca('docs/operacao/legitimo-interesse.md', '   finalidade, ou é longa demais para a hipótese B?\\n', '   finalidade, ou é longa demais para a hipótese B?\\n6. **Contar os clientes que pararam de pedir**, ou listá-los com nome e telefone para o comerciante os chamar\\n   de volta (ADR-097, Decisão 4): cabe na hipótese B, pede um teste próprio, ou pede consentimento?\\n');`);

// ── 2 · o que acabou: vezes e horas, sem o tempo com a loja aberta
troca(A, `**O que acabou aparece em quantas vezes e por quanto tempo, com a loja aberta**, e sem uma
conta de dinheiro perdido: ninguém sabe quantos pediriam.`,
`**O que acabou aparece em quantas vezes, com a hora em que acabou e a hora em que
voltou**, e sem uma conta de dinheiro perdido: ninguém sabe quantos pediriam. Não diz por quanto tempo com a loja aberta, porque nenhum
serviço guarda quando a loja esteve aberta.`);
troca(S, 'e o que acabou, em quantas vezes e por quanto tempo com a loja aberta\n', 'e o que acabou, em quantas vezes, e a hora em que acabou e voltou\n');
troca(S, 'para a tela Vendas mostrar quantas vezes e por quanto tempo um item faltou (ADR-097, Decisão 6).', 'para a tela Vendas mostrar quantas vezes um item acabou, e a hora em que acabou e voltou (ADR-097, Decisão 6).');

// ── 3 · a venda conta quando o pedido nasceu, e o dia vem do merchant
troca(A, 'O dia é o dia operacional da loja (ADR-025). A comparação é com o mesmo dia da semana anterior, até a mesma hora. Sem semana anterior, a\ntela diz que não há com o que comparar.',
`**A venda conta no dia e na hora em que o pedido nasceu**, e não na hora em que foi encerrado: o esquecido de sábado, encerrado na segunda,
é venda de sábado. O dia operacional e a hora da loja ficam gravados no pedido desde a fatia 4. O dia vem do \`merchant\`, que é quem o
calcula (ADR-046 §6): o \`order\` recebe e guarda.

O dia se compara com o mesmo dia da semana anterior, até a mesma hora; a semana e o mês, com os anteriores, até o mesmo ponto. Sem período
anterior, a tela diz que não há com o que comparar.`);
troca(S, 'no dia operacional da loja; DEVE comparar o dia com o mesmo dia da semana anterior até a mesma hora; e,',
  'no dia operacional em que o pedido nasceu; DEVE dizer à parte quanto falta receber, com o Pix que espera confirmação separado do não recebido; DEVE comparar o dia com o mesmo dia da semana anterior até a mesma hora, e a semana e o mês com os anteriores até o mesmo ponto; e,');
troca(S, 'PARA um pedido das 01:30 de domingo, numa loja que abriu no sábado, O SISTEMA DEVE contá-lo no sábado, à 01h.', 'PARA um pedido que nasceu às 01:30 de domingo, O SISTEMA DEVE contá-lo no sábado, à 01h, mesmo que ele tenha sido encerrado noutro dia.');
troca(S, '// ── o domínio e a revisão jurídica', `// ── a ADR-025 ganha o quinto lugar, e a fatia 4, o que grava ────────────────────────────────────
const A25 = acha('025');
const t25 = 'a tela Vendas é o quinto lugar que usa o dia operacional';
troca(A25, 'o fuso só troca com a loja\\nfechada (ADR-092)\\n', 'o fuso só troca com a loja\\nfechada (ADR-092) · **emendada em ' + data + '**: ' + t25 + ' (R-27)\\n');
saida[A25] = saida[A25].replace(/\\n*$/, '\\n') + '\\n## Emenda de ' + data + ', R-27 — ' + t25 + \`

O Contexto diz *"Quatro lugares, e só quatro"*. **São cinco desde a ADR-097**, decisão do Rafael: a tela Vendas pergunta em que dia o
pedido nasceu. O \\\`order\\\` grava o dia no pedido desde a fatia 4 do marco 3, e não o recalcula: o valor vem do \\\`merchant\\\`, que continua a ser
quem o calcula (ADR-046 §6).
\`;
trocas += 1;
troca(IDX, linhaDe(IDX, '025'), linhaDe(IDX, '025').replace(/ \\|$/, \` · **emendada** (\${data}: \${t25} — R-27) |\`));
troca('docs/dominio/pedido.md', '- **O toque errado ao encerrar** (ADR-095).', \`- **O dia operacional e a hora da loja em que o pedido nasceu** (ADR-097, Decisão 1). A árvore acima
  não os tem. A fatia 4 os escreve aqui, com o dia vindo do \\\`merchant\\\`, para a tela Vendas do marco 6.
- **O toque errado ao encerrar** (ADR-095).\`);

// ── o domínio e a revisão jurídica`);

// ── 4 · lucro e comparação ficam só na ADR
troca(S, "troca(PRD, '| Operação em múltiplas cidades ou regiões |', '| Lucro por produto, e comparação com outras lojas | O sistema não sabe quanto a loja paga pelo que compra, e o dado de uma loja não serve a outra (ADR-097) |\\n| Operação em múltiplas cidades ou regiões |');\n", '');
troca(A, '**Recusadas:** o sistema não sabe', '**Recusadas pela rodada:** o sistema não sabe');

// ── 5 · só texto
troca(A, '| O que mais sai, e o que quase não sai? | `order` |', '| O que mais sai, e o que quase não sai? | `order`; `catalog`, os que não venderam nenhum |');
troca(A, 'um serviço a mais para três leituras que o `order` responde\nsozinho.', 'um serviço a mais para o que o `order` e o `catalog` já\nrespondem.');
troca(A, 'sob a permissão de ver vendas. **Nenhum banco', 'sob a permissão de ver vendas, que o `catalog` passa a\nreconhecer. **Nenhum banco');
troca(A, '**quanto entrou é pergunta do fechamento**.', '**quanto entrou é pergunta do fechamento**, e o do marco 6\nsó soma o que passou por entregador.');
troca(S, 'ela diz quanto se vendeu, e ele, quanto entrou.', 'ela diz quanto se vendeu, e ele, quanto entrou pelas entregas (H7.3).');
troca(A, 'antes do piloto, que começa nesse marco, e por isso', 'antes do piloto, que a proposta `pronto-para-vender.md` sugere a partir desse marco, e por isso');
troca(A, 'O fechamento do dia é a hora em que o dono quer os números, e\nsistemas concorrentes já os mostram.', 'O fechamento do dia é a hora em que o dono quer os números.');
troca(A, 'ADR-025 (o dia da loja),\n', 'ADR-025 (o dia da loja — emendada\n  por esta), ADR-046 (quem calcula o dia), ADR-095 (encerrar é um toque),\n');
troca(A, '**Falta uma coisa:** o `catalog` guarda', '**Faltam duas coisas:** o pedido não diz o dia e a hora da loja em que nasceu, e o `catalog` guarda');
troca(A, 'são do Rafael, de 02/01/2027. O detalhe é da rodada.*', 'são do Rafael, de 02/01/2027. Também são dele, do mesmo dia: a venda conta quando o pedido nasceu; o\nque acabou aparece em vezes e horas; e o número dos clientes que pararam espera o advogado. O resto do detalhe é da rodada.*');
troca(S, 'node r27/aplica-r25.mjs', 'node r27/aplica-r27.mjs');
troca(AP, 'ok: 8 arquivos, 18 trocas;', 'ok: 11 arquivos, 23 trocas;');
troca(AP, 'o marco 6 no §10; um não-objetivo no §7 |', 'o marco 6 no §10 |');
troca(AP, '| `estabelecimento.md` e `catalogo.md` |', '| ADR-025 | uma emenda: a tela Vendas é o quinto lugar que usa o dia operacional |\n| `pedido.md` | o dia e a hora em que o pedido nasceu, para a fatia 4 |\n| `legitimo-interesse.md` | a mesma pergunta da 3.2 |\n| `estabelecimento.md` e `catalogo.md` |');
troca(AP, 'o enum, dois javadocs,', 'o enum, três javadocs,');
troca(AP, 'nenhuma linha espera a história de vendas.', 'nenhuma linha espera a história de vendas. A **160** espera a rodada que desenhar o marco 6: esta\n  acrescenta uma história a ele e não desenha o fechamento.');

for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
console.log(`ok: ${Object.keys(saida).length} arquivos, ${n} trocas`);
