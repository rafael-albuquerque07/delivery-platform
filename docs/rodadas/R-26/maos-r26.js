// R-26 — os consertos do pacote, antes de o script rodar: node r26/maos-r26.js
// As quatro respostas do Rafael (02/01/2027) e os consertos de texto do revisor-de-pacote.
// Cada trecho casa uma vez só, e nada é escrito antes de todos casarem.
const fs = require('node:fs');
const S = 'r26/aplica-r26.mjs';
const G = 'r26/agentes-2-2.md';
const AP = 'r26/APLICAR-r26-v3-as-pontas-dos-marcos-1-e-2-e-o-link-que-monta.md';
const saida = {};
let n = 0;
const troca = (p, a, b) => {
  saida[p] ??= fs.readFileSync(p, 'utf8');
  const c = saida[p].split(a).length - 1;
  if (c !== 1) throw new Error(`${p}: casou ${c} — ${a.slice(0, 80)}`);
  saida[p] = saida[p].replace(a, () => b);
  n += 1;
};

// ── 1 · a fatia 4: decisão do Rafael, com o texto certo
troca(S, 'O PRD §8.1 mede tempo, perda e quanto o sistema resolve sozinho. A\nfatia 4 herda mais um cuidado: guardar, em cada mudança de estado, **a hora e quem a fez** — uma pessoa, com o usuário, ou o sistema.\nCom a \\`origem\\`, que o pedido já tem, isso responde quantos pedidos terminaram sem ninguém tocar e quanto cada etapa demorou. As\nmétricas do fechamento são do marco 6, e não daqui.\n',
  'A fatia 4 guarda, em cada mudança\nde estado, **a hora e quem a fez**: o cliente, uma pessoa da loja, com o usuário, ou o sistema. *Decisão do Rafael, de 02/01/2027.*\n\nIsso responde quanto cada etapa demorou. Quantos pedidos passaram pelo canal sem ninguém intervir, que é a métrica do PRD §8.1, quem\nresponde é a conversa. As métricas do fechamento são do marco 6.\n\n**Não é o histórico de alteração de preço e de cadastro**, que espera o primeiro lojista pagante (razão, linha 119).\n');

// ── 2 · a 2.1c continua em parte, com o que falta
troca(S, "x[4] = x[4].slice('em parte: '.length).split('. `ConvidarParaEquipe`, `NovoProduto`')[0]", "x[4] = x[4].split('. `ConvidarParaEquipe`, `NovoProduto`')[0]");
troca(S, '"2.1c · no 403 ao publicar, diz que falta permissão, ao lado do produto"\';\n  if',
  '"2.1c · no 403 ao publicar, diz que falta permissão, ao lado do produto". Falta teste da recusa ao tirar do ar, no `CardapioPorSecao` e no `ProdutoAberto`; nas outras escritas do `ProdutoAberto`; no `FormulariosDeCorrigir`; no `BlocosDoCadastro`; nas gravações da `ConfiguracaoDaLoja`; na do meio a meio da seção (`MeioAMeioDaSecao`); e ao abrir o `CardapioPorSecao`, o `ProdutoAberto` e o `HorarioDaSemana`. E o `NovoProduto`, sem a permissão de ver o cardápio, mostra a frase genérica (R-26)\';\n  if');

// ── 3 · o link: o que a ADR do 7a resolve a mais
troca(S, '- **o consumo no local continua fora do canal** (ADR-096, Decisão 5).\n',
  '- **o consumo no local continua fora do canal** (ADR-096, Decisão 5);\n'
  + '- **o código não escolhe a loja:** ela continua vindo do número de destino (\\`conversa.md\\`, V6), e o código de uma montagem de outra\n  loja responde como inexistente;\n'
  + '- **a P4 e a H8.1**, que põe a forma de pagamento *"na própria conversa"*, ganham emenda, ou a razão escrita de não mudarem;\n'
  + '- **o \\`CLAUDE.md\\`, a ADR-021 e o \\`premissas-do-front.md\\`** dizem que não há carrinho, e mudam na mesma alteração;\n'
  + '- **a página passa a gravar.** A §4 só previa leitura: o limite de taxa vale também para a escrita, e a montagem pode ter um telefone;\n'
  + '- **a base legal do número** (ADR-013 §2), e como ele é alcançado e apagado sem um \\`contatoId\\` (ADR-013 §6);\n'
  + '- **o endereço de sempre** depende da H9.3, do marco 9;\n'
  + '- **o lembrete de R$ 0,32** quase consome sozinho a meta do PRD §8.1, de menos de R$ 0,35 de canal por pedido.\n');
troca(S, 'o WhatsApp abre com **um código curto**, e nunca com os itens ou o preço.', 'o WhatsApp abre com o nome da loja e **um código curto**, e nunca com os itens ou o preço.');
troca(S, 'a mensagem leva só o código, e quem precifica é a cotação.', 'a mensagem leva só o nome da loja e o código, e quem precifica é a cotação.');

// ── 4 · o aviso do Muse foi em outra conversa
troca(G, 'e um aviso do próprio Muse apareceu como mensagem do cliente |', 'e um aviso do próprio Muse apareceu como mensagem do cliente, fora da conversa com a loja |');

// ── 5 · só texto, nos documentos que o pacote já muda ou que ele deixaria velhos
troca(S, '*A conta: 30 dias, as 1.000 primeiras mensagens do mês grátis por número, e R$ 0,035 em cada uma das outras. O número de mensagens por\npedido nunca foi medido.*',
  '*A conta: 30 dias, as 1.000 primeiras mensagens do mês grátis por número, e R$ 0,035 em cada uma das outras. As grátis vêm de fonte de\nterceiros (\\`docs/propostas/pronto-para-vender.md\\`). O PRD §9 diz R$ 360 com 6 mensagens e 50 pedidos porque conta R$ 0,04 em todas,\nsem as grátis. O número de mensagens por pedido nunca foi medido.*');
troca(S, 'está no §10: é deste serviço, e vem depois do marco 6.', 'está no §10: é deste serviço, e vem depois do marco 6, salvo se a rodada dele decidir o contrário (ADR-096).');
troca(S, '§10: é do `settlement-service`, e vem depois do marco 6.', '§10: é do `settlement-service`, e vem depois do marco 6, salvo se a rodada dele decidir o contrário (ADR-096).');
troca(S, '// ── o cabeçalho do razão', `// ── o que o texto novo deixaria velho ───────────────────────────────────────────────────────────
const AG = 'docs/propostas/os-agentes-de-terceiros-e-o-canal.md';
troca(AG, 'Tudo desta seção foi lido em 24/12/2026 e muda depressa.', 'Tudo desta seção foi lido em 24/12/2026, salvo a §2.2, de 28/12/2026, e muda depressa.');
troca(AG, 'que envia se o cliente mandar, e isso não foi exercido.', 'que envia se o cliente mandar, e isso não foi exercido. *Respondido em parte em 28/12/2026 (§2.2).*');
troca(L, 'com a forma e o momento da §2 já decididos', 'com a forma e o momento da §2 e da §2.1 já decididos');
troca('docs/dividas.md', 'com a forma e o momento da §2 já decididos', 'com a forma e o momento da §2 e da §2.1 já decididos');
troca('docs/dominio/conversa.md', '> fonte oficial antes do marco 7**.', '> fonte oficial antes do marco 7** — a ADR-075, na emenda da R-26, traz o que se leu depois.');
troca(M1, 'pelo \`auditor-de-marco\` na A-1; exercida,', 'pelo \`auditor-de-marco\` na A-1; a tela da 2.2d e os testes da 2.1a, 2.1c e 2.2d, na R-26; exercida,');
troca(M2, 'pelo \`auditor-de-marco\` na A-1; exercida,', 'pelo \`auditor-de-marco\` na A-1; a tela da 3.2b, na R-26; exercida,');

// ── o cabeçalho do razão`);
troca(AP, '11 arquivos, 24 trocas', '12 arquivos, 31 trocas');
troca(AP, '--exclude-dir=r26 --exclude=.env', '--exclude-dir=r26 --exclude-dir=n2-v2 --exclude=.env');
troca(AP, 'quatro testes da recusa por permissão, nas três telas que a tratavam sem teste |', 'quatro testes da recusa por permissão, em três telas que a tratavam sem teste. O critério continua em parte, com a lista do que falta |');

for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
console.log(`ok: ${Object.keys(saida).length} arquivos, ${n} trocas`);
